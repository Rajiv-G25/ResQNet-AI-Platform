import { NextRequest } from "next/server";
import { db } from "@/db";
import { dashboardWidgets } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { getTokenFromRequest } from "@/lib/auth";
import { apiError, apiSuccess } from "@/lib/utils";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = getTokenFromRequest(request);
  if (!user || (user.role !== "OPERATOR" && user.role !== "ADMIN")) {
    return apiError("Forbidden", 403);
  }

  const { id } = await params;
  await db.delete(dashboardWidgets).where(
    and(eq(dashboardWidgets.id, parseInt(id)), eq(dashboardWidgets.userId, user.userId))
  );

  return apiSuccess({ message: "Widget deleted" });
}
