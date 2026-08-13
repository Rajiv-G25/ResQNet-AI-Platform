import { NextRequest } from "next/server";
import { db } from "@/db";
import { citizenReports, users, incidentUpdates, responseAssignments, responders, ambulances, incidents } from "@/db/schema";
import { eq } from "drizzle-orm";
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

  let report;
  if (id.startsWith("RQ-")) {
    const [r] = await db.select().from(citizenReports).where(eq(citizenReports.reportId, id));
    report = r;
  } else {
    const [r] = await db.select().from(citizenReports).where(eq(citizenReports.id, parseInt(id)));
    report = r;
  }

  if (!report) return apiError("Report not found", 404);

  const [citizen] = await db.select().from(users).where(eq(users.id, report.citizenId));

  const timeline = await db
    .select()
    .from(incidentUpdates)
    .where(eq(incidentUpdates.reportId, report.id))
    .orderBy(incidentUpdates.createdAt);

  const [assignment] = await db
    .select()
    .from(responseAssignments)
    .where(eq(responseAssignments.reportId, report.id));

  let incident = null;
  if (report.incidentId) {
    const [inc] = await db.select().from(incidents).where(eq(incidents.id, report.incidentId));
    incident = inc;
  }

  return apiSuccess({
    report: { ...report, citizen: { name: citizen?.name, email: citizen?.email, phone: citizen?.phone } },
    timeline,
    assignment: assignment || null,
    incident,
  });
}
