import { NextRequest } from "next/server";
import { db } from "@/db";
import { missions } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { getTokenFromRequest } from "@/lib/auth";
import { apiError, apiSuccess } from "@/lib/utils";
import { z } from "zod";

const missionSchema = z.object({
  title: z.string().min(1).max(200),
  objective: z.string().optional(),
  question: z.string().min(1),
  resultJson: z.string().optional(),
  sqlUsed: z.string().optional(),
  tablesUsed: z.string().optional(),
  executionTime: z.number().optional(),
  stepCount: z.number().optional(),
  chartCount: z.number().optional(),
});

export async function GET(request: NextRequest) {
  const user = getTokenFromRequest(request);
  if (!user || (user.role !== "OPERATOR" && user.role !== "ADMIN")) {
    return apiError("Forbidden", 403);
  }

  const userMissions = await db
    .select()
    .from(missions)
    .where(eq(missions.userId, user.userId))
    .orderBy(desc(missions.createdAt));

  return apiSuccess({ missions: userMissions });
}

export async function POST(request: NextRequest) {
  const user = getTokenFromRequest(request);
  if (!user || (user.role !== "OPERATOR" && user.role !== "ADMIN")) {
    return apiError("Forbidden", 403);
  }

  try {
    const body = await request.json();
    const parsed = missionSchema.safeParse(body);
    if (!parsed.success) return apiError("Invalid request: " + parsed.error.message, 400);

    const [mission] = await db.insert(missions).values({
      ...parsed.data,
      userId: user.userId,
      status: "ACTIVE",
    }).returning();

    return Response.json({ success: true, mission }, { status: 201 });
  } catch (err) {
    console.error("Mission creation error:", err);
    return apiError("Failed to save mission", 500);
  }
}
