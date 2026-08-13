import { NextRequest } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { hashPassword, signToken } from "@/lib/auth";
import { apiError, apiSuccess } from "@/lib/utils";
import { z } from "zod";

const signupSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(6),
  phone: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = signupSchema.safeParse(body);
    if (!parsed.success) return apiError("Invalid request: " + parsed.error.message, 400);

    const { name, email, password, phone } = parsed.data;

    const existing = await db.select().from(users).where(eq(users.email, email.toLowerCase()));
    if (existing.length > 0) return apiError("Email already registered", 409);

    const passwordHash = await hashPassword(password);
    const [user] = await db.insert(users).values({
      name,
      email: email.toLowerCase(),
      passwordHash,
      role: "CITIZEN",
      phone: phone || null,
    }).returning();

    const token = signToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    });

    const response = apiSuccess({
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      token,
    });

    const res = new Response(response.body, {
      status: 201,
      headers: response.headers,
    });
    res.headers.set(
      "Set-Cookie",
      `resqnet_token=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${7 * 24 * 60 * 60}`
    );
    return res;
  } catch (err) {
    console.error("Signup error:", err);
    return apiError("Server error", 500);
  }
}
