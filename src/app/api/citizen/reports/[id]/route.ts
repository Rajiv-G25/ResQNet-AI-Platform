import { NextRequest } from "next/server";
import { db } from "@/db";
import { citizenReports, incidentUpdates, responseAssignments, responders, ambulances } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { getTokenFromRequest } from "@/lib/auth";
import { apiError, apiSuccess } from "@/lib/utils";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = getTokenFromRequest(request);
  if (!user) return apiError("Unauthorized", 401);

  const { id } = await params;

  // Find by reportId string or numeric id
  let report;
  if (id.startsWith("RQ-")) {
    const [r] = await db.select().from(citizenReports).where(eq(citizenReports.reportId, id));
    report = r;
  } else {
    const [r] = await db.select().from(citizenReports).where(eq(citizenReports.id, parseInt(id)));
    report = r;
  }

  if (!report) return apiError("Report not found", 404);

  // Security: Citizens can only see their own reports
  if (user.role === "CITIZEN" && report.citizenId !== user.userId) {
    return apiError("Forbidden", 403);
  }

  // Get timeline
  const updates = await db
    .select()
    .from(incidentUpdates)
    .where(eq(incidentUpdates.reportId, report.id))
    .orderBy(incidentUpdates.createdAt);

  // Get assignment
  const [assignment] = await db
    .select()
    .from(responseAssignments)
    .where(eq(responseAssignments.reportId, report.id));

  let responderInfo = null;
  let ambulanceInfo = null;

  if (assignment?.responderId) {
    const [r] = await db.select().from(responders).where(eq(responders.id, assignment.responderId));
    responderInfo = r ? { name: r.name, teamType: r.teamType } : null;
  }
  if (assignment?.ambulanceId) {
    const [a] = await db.select().from(ambulances).where(eq(ambulances.id, assignment.ambulanceId));
    ambulanceInfo = a ? { ambulanceId: a.ambulanceId, eta: a.eta } : null;
  }

  return apiSuccess({
    report,
    timeline: updates,
    assignment: assignment ? { ...assignment, responder: responderInfo, ambulance: ambulanceInfo } : null,
  });
}
