import { NextRequest } from "next/server";
import { db } from "@/db";
import { citizenReports, incidents, incidentUpdates, locations } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { getTokenFromRequest } from "@/lib/auth";
import { apiError, apiSuccess, generateReportId, generateIncidentId } from "@/lib/utils";
import { z } from "zod";

const reportSchema = z.object({
  reportType: z.enum(["MEDICAL", "FIRE", "ROAD_ACCIDENT", "FLOOD", "PUBLIC_SAFETY", "INFRASTRUCTURE", "GAS_CHEMICAL", "OTHER"]),
  description: z.string().min(10).max(2000),
  citizenSeverity: z.enum(["LOW", "MODERATE", "HIGH", "CRITICAL"]).optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  address: z.string().optional(),
  zone: z.string().optional(),
  contactPhone: z.string().optional(),
});

export async function GET(request: NextRequest) {
  const user = getTokenFromRequest(request);
  if (!user) return apiError("Unauthorized", 401);

  const reports = await db
    .select()
    .from(citizenReports)
    .where(eq(citizenReports.citizenId, user.userId))
    .orderBy(desc(citizenReports.createdAt));

  return apiSuccess({ reports });
}

export async function POST(request: NextRequest) {
  const user = getTokenFromRequest(request);
  if (!user) return apiError("Unauthorized", 401);

  try {
    const body = await request.json();
    const parsed = reportSchema.safeParse(body);
    if (!parsed.success) return apiError("Invalid request: " + parsed.error.message, 400);

    const data = parsed.data;
    const reportId = generateReportId();
    const incidentId = generateIncidentId();

    // Find or create location
    let locationId: number;
    const zoneName = data.zone || "Zone 1";
    const existingLocs = await db.select().from(locations).where(eq(locations.zone, zoneName));

    if (existingLocs.length > 0) {
      locationId = existingLocs[0].id;
    } else {
      const [newLoc] = await db.insert(locations).values({
        zone: zoneName,
        district: "Unknown District",
        latitude: data.latitude || 14.5995,
        longitude: data.longitude || 120.9842,
        address: data.address || "Unknown Address",
        riskLevel: "MEDIUM",
        population: 50000,
      }).returning();
      locationId = newLoc.id;
    }

    // Create incident
    const [incident] = await db.insert(incidents).values({
      incidentId,
      type: data.reportType,
      severity: data.citizenSeverity || "MODERATE",
      status: "RECEIVED",
      description: data.description,
      locationId,
    }).returning();

    // Create citizen report
    const [report] = await db.insert(citizenReports).values({
      reportId,
      citizenId: user.userId,
      incidentId: incident.id,
      reportType: data.reportType,
      description: data.description,
      citizenSeverity: data.citizenSeverity || null,
      latitude: data.latitude || null,
      longitude: data.longitude || null,
      address: data.address || null,
      zone: zoneName,
      contactPhone: data.contactPhone || null,
      status: "RECEIVED",
    }).returning();

    // Create initial update
    await db.insert(incidentUpdates).values({
      reportId: report.id,
      status: "RECEIVED",
      publicMessage: "Your report has been received. Our team is reviewing it.",
      internalMessage: "New citizen report submitted",
      createdBy: user.userId,
    });

    return Response.json({
      success: true,
      reportId,
      status: "RECEIVED",
      message: "Your emergency report has been submitted successfully.",
    }, { status: 201 });

  } catch (err) {
    console.error("Report creation error:", err);
    return apiError("Failed to create report", 500);
  }
}
