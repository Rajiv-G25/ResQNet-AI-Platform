import { NextRequest } from "next/server";
import { db } from "@/db";
import { citizenReports, incidentUpdates, responseAssignments, responders, ambulances, incidents } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getTokenFromRequest } from "@/lib/auth";
import { apiError, apiSuccess } from "@/lib/utils";
import { z } from "zod";

const updateSchema = z.object({
  status: z.enum(["RECEIVED", "VERIFIED", "RESPONSE_ASSIGNED", "DISPATCHED", "EN_ROUTE", "ON_SCENE", "BEING_MANAGED", "RESOLVED", "CLOSED", "CANCELLED"]),
  publicMessage: z.string().min(1).max(500),
  internalMessage: z.string().optional(),
  responderId: z.number().optional(),
  ambulanceId: z.number().optional(),
  eta: z.number().optional(),
});

const PUBLIC_MESSAGES: Record<string, string> = {
  RECEIVED: "Your report has been received. Our team is reviewing it.",
  VERIFIED: "Your incident has been verified by our team. A response is being arranged.",
  RESPONSE_ASSIGNED: "A response team has been assigned to your incident.",
  DISPATCHED: "Emergency responders have been dispatched to your location.",
  EN_ROUTE: "Your emergency response team is currently on the way.",
  ON_SCENE: "Emergency responders are now on scene.",
  BEING_MANAGED: "The situation is being actively managed by our team.",
  RESOLVED: "Your incident has been resolved. Thank you for reporting.",
  CLOSED: "This report has been closed.",
  CANCELLED: "This report has been cancelled.",
};

export async function POST(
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

  try {
    const body = await request.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) return apiError("Invalid request: " + parsed.error.message, 400);

    const { status, publicMessage, internalMessage, responderId, ambulanceId, eta } = parsed.data;

    // Update report status
    await db.update(citizenReports).set({
      status: status as typeof citizenReports.$inferInsert["status"],
      updatedAt: new Date(),
    }).where(eq(citizenReports.id, report.id));

    // Update incident status if linked
    if (report.incidentId) {
      await db.update(incidents).set({
        status: status as typeof incidents.$inferInsert["status"],
        resolvedAt: status === "RESOLVED" ? new Date() : null,
        updatedAt: new Date(),
      }).where(eq(incidents.id, report.incidentId));
    }

    // Create update log
    await db.insert(incidentUpdates).values({
      reportId: report.id,
      status: status as typeof incidentUpdates.$inferInsert["status"],
      publicMessage: publicMessage || PUBLIC_MESSAGES[status] || "Status updated.",
      internalMessage: internalMessage || `Status changed to ${status} by operator`,
      createdBy: user.userId,
    });

    // Handle assignment if provided
    if (responderId || ambulanceId) {
      const existing = await db.select().from(responseAssignments).where(eq(responseAssignments.reportId, report.id));
      if (existing.length > 0) {
        await db.update(responseAssignments).set({
          responderId: responderId || existing[0].responderId,
          ambulanceId: ambulanceId || existing[0].ambulanceId,
          eta: eta || existing[0].eta,
          status: status,
        }).where(eq(responseAssignments.reportId, report.id));
      } else {
        await db.insert(responseAssignments).values({
          reportId: report.id,
          responderId: responderId || null,
          ambulanceId: ambulanceId || null,
          eta: eta || null,
          status: status,
        });
      }

      // Update responder availability
      if (responderId) {
        await db.update(responders).set({
          availability: false,
          status: "DEPLOYED",
        }).where(eq(responders.id, responderId));
      }

      // Update ambulance status
      if (ambulanceId) {
        await db.update(ambulances).set({
          status: "DISPATCHED",
          eta: eta || null,
        }).where(eq(ambulances.id, ambulanceId));
      }
    }

    return apiSuccess({ message: "Report updated successfully", status });
  } catch (err) {
    console.error("Update error:", err);
    return apiError("Failed to update report", 500);
  }
}
