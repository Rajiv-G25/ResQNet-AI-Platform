import { NextRequest } from "next/server";
import { db } from "@/db";
import { dashboardWidgets } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { getTokenFromRequest } from "@/lib/auth";
import { apiError, apiSuccess } from "@/lib/utils";
import { z } from "zod";

const widgetSchema = z.object({
  title: z.string().min(1).max(200),
  widgetType: z.enum(["BAR", "LINE", "PIE", "SCATTER", "TABLE", "METRIC"]),
  configuration: z.string(),
  missionId: z.number().optional(),
});

export async function GET(request: NextRequest) {
  const user = getTokenFromRequest(request);
  if (!user || (user.role !== "OPERATOR" && user.role !== "ADMIN")) {
    return apiError("Forbidden", 403);
  }

  const widgets = await db
    .select()
    .from(dashboardWidgets)
    .where(eq(dashboardWidgets.userId, user.userId))
    .orderBy(desc(dashboardWidgets.createdAt));

  return apiSuccess({ widgets });
}

export async function POST(request: NextRequest) {
  const user = getTokenFromRequest(request);
  if (!user || (user.role !== "OPERATOR" && user.role !== "ADMIN")) {
    return apiError("Forbidden", 403);
  }

  try {
    const body = await request.json();
    const parsed = widgetSchema.safeParse(body);
    if (!parsed.success) return apiError("Invalid request", 400);

    const [widget] = await db.insert(dashboardWidgets).values({
      ...parsed.data,
      userId: user.userId,
      missionId: parsed.data.missionId || null,
    }).returning();

    return Response.json({ success: true, widget }, { status: 201 });
  } catch (err) {
    console.error("Widget error:", err);
    return apiError("Failed to save widget", 500);
  }
}
