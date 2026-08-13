import { NextRequest } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { comparePassword, signToken } from "@/lib/auth";
import { apiError, apiSuccess } from "@/lib/utils";
import { z } from "zod";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) return apiError("Invalid request", 400);

    const { email, password } = parsed.data;
    const [user] = await db.select().from(users).where(eq(users.email, email.toLowerCase()));

    if (!user) return apiError("Invalid credentials", 401);

    const valid = await comparePassword(password, user.passwordHash);
    if (!valid) return apiError("Invalid credentials", 401);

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

    // Set cookie
    const res = new Response(response.body, {
      status: response.status,
      headers: response.headers,
    });
    res.headers.set(
      "Set-Cookie",
      `resqnet_token=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${7 * 24 * 60 * 60}`
    );
    return res;
  } catch (err) {
    console.error("Login error:", err);
    return apiError("Server error", 500);
  }
}
