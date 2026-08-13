import { NextRequest } from "next/server";
import { db } from "@/db";
import { citizenReports, incidents, locations, responders, ambulances, hospitals } from "@/db/schema";
import { eq, and, sql } from "drizzle-orm";
import { getTokenFromRequest } from "@/lib/auth";
import { apiError, apiSuccess } from "@/lib/utils";

function calcPriority(
  severity: string,
  riskLevel: string,
  availableResponders: number,
  hospitalOccupancy: number
): { priority: string; confidence: number } {
  let score = 0;
  if (severity === "CRITICAL") score += 40;
  else if (severity === "HIGH") score += 30;
  else if (severity === "MODERATE") score += 20;
  else score += 10;

  if (riskLevel === "CRITICAL") score += 25;
  else if (riskLevel === "HIGH") score += 15;
  else if (riskLevel === "MEDIUM") score += 8;

  if (availableResponders < 2) score += 15;
  else if (availableResponders < 5) score += 8;

  if (hospitalOccupancy > 0.85) score += 20;
  else if (hospitalOccupancy > 0.7) score += 10;

  const priority = score >= 70 ? "CRITICAL" : score >= 50 ? "HIGH" : score >= 30 ? "MEDIUM" : "LOW";
  const confidence = Math.min(95, 60 + score * 0.3);

  return { priority, confidence: Math.round(confidence) };
}

function getRecommendedResponse(type: string, priority: string): string {
  const responses: Record<string, Record<string, string>> = {
    MEDICAL: {
      CRITICAL: "Ambulance + Medical Team + Hospital Pre-Alert",
      HIGH: "Ambulance + Medical Team",
      MEDIUM: "Medical Team",
      LOW: "Medical Unit",
    },
    FIRE: {
      CRITICAL: "Multiple Fire Units + Rescue Team + Medical Standby",
      HIGH: "Fire Unit + Rescue Team",
      MEDIUM: "Fire Unit",
      LOW: "Fire Unit (Single)",
    },
    ROAD_ACCIDENT: {
      CRITICAL: "Ambulance + Medical Team + Police + Fire (Extrication)",
      HIGH: "Ambulance + Medical Team + Police",
      MEDIUM: "Police + Medical Unit",
      LOW: "Police",
    },
    FLOOD: {
      CRITICAL: "Flood Response Team + Rescue Boats + Medical Standby",
      HIGH: "Flood Response Team + Rescue",
      MEDIUM: "Flood Response Team",
      LOW: "Monitoring Team",
    },
    GAS_CHEMICAL: {
      CRITICAL: "HAZMAT + Fire + Medical + Evacuation Team",
      HIGH: "HAZMAT + Medical Team",
      MEDIUM: "HAZMAT Unit",
      LOW: "HAZMAT Assessment",
    },
    DEFAULT: {
      CRITICAL: "Full Emergency Response",
      HIGH: "Emergency Team + Support",
      MEDIUM: "Response Team",
      LOW: "Single Unit",
    },
  };

  return (responses[type] || responses.DEFAULT)[priority] || "Emergency Response Team";
}

function getTriageReason(
  severity: string,
  type: string,
  riskLevel: string,
  availableResponders: number,
  hospitalOccupancy: number
): string {
  const parts = [];

  if (severity === "CRITICAL" || severity === "HIGH") {
    parts.push(`Reported ${severity.toLowerCase()} severity incident`);
  }

  if (riskLevel === "CRITICAL" || riskLevel === "HIGH") {
    parts.push(`high-risk zone classification`);
  }

  if (availableResponders < 3) {
    parts.push(`limited responder availability (${availableResponders} available)`);
  }

  if (hospitalOccupancy > 0.8) {
    parts.push(`nearby hospitals near capacity (${Math.round(hospitalOccupancy * 100)}% occupancy)`);
  }

  if (type === "MEDICAL") parts.push("medical emergency requires immediate intervention");
  if (type === "GAS_CHEMICAL") parts.push("chemical hazard poses environmental risk");

  return parts.length > 0
    ? parts.map((p, i) => i === 0 ? p.charAt(0).toUpperCase() + p.slice(1) : p).join(", ") + "."
    : "Standard emergency response recommended based on incident type and location.";
}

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

  // Get incident
  let incident = null;
  if (report.incidentId) {
    const [inc] = await db.select().from(incidents).where(eq(incidents.id, report.incidentId));
    incident = inc;
  }

  // Get location info
  let location = null;
  if (incident?.locationId) {
    const [loc] = await db.select().from(locations).where(eq(locations.id, incident.locationId));
    location = loc;
  }

  // Count available responders in zone
  let availableResponders = 0;
  if (location) {
    const [result] = await db
      .select({ count: sql<number>`count(*)` })
      .from(responders)
      .where(and(eq(responders.locationId, location.id), eq(responders.availability, true)));
    availableResponders = Number(result?.count || 0);
  }

  // Get hospital occupancy
  let avgOccupancy = 0.6;
  if (location) {
    const [hResult] = await db
      .select({ avg: sql<number>`avg(occupancy)` })
      .from(hospitals)
      .where(eq(hospitals.locationId, location.id));
    if (hResult?.avg) avgOccupancy = Number(hResult.avg);
  }

  const severity = incident?.severity || report.citizenSeverity || "MODERATE";
  const type = report.reportType;
  const riskLevel = location?.riskLevel || "MEDIUM";

  const { priority, confidence } = calcPriority(severity, riskLevel, availableResponders, avgOccupancy);
  const recommendedResponse = getRecommendedResponse(type, priority);
  const reason = getTriageReason(severity, type, riskLevel, availableResponders, avgOccupancy);

  return apiSuccess({
    triage: {
      priority,
      recommendedResponse,
      reason,
      confidence,
      details: {
        severity,
        riskLevel,
        availableResponders,
        hospitalOccupancy: Math.round(avgOccupancy * 100),
        zone: location?.zone,
      },
    },
  });
}
