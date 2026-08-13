import { NextRequest } from "next/server";
import { db } from "@/db";
import { missions } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { getTokenFromRequest } from "@/lib/auth";
import { apiError, apiSuccess } from "@/lib/utils";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = getTokenFromRequest(request);
  if (!user || (user.role !== "OPERATOR" && user.role !== "ADMIN")) {
    return apiError("Forbidden", 403);
  }

  const { id } = await params;
  const [mission] = await db.select().from(missions).where(
    and(eq(missions.id, parseInt(id)), eq(missions.userId, user.userId))
  );

  if (!mission) return apiError("Mission not found", 404);
  return apiSuccess({ mission });
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = getTokenFromRequest(request);
  if (!user || (user.role !== "OPERATOR" && user.role !== "ADMIN")) {
    return apiError("Forbidden", 403);
  }

  const { id } = await params;
  await db.delete(missions).where(
    and(eq(missions.id, parseInt(id)), eq(missions.userId, user.userId))
  );

  return apiSuccess({ message: "Mission deleted" });
}
