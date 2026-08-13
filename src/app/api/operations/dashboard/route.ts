import { NextRequest } from "next/server";
import { db } from "@/db";
import { incidents, citizenReports, hospitals, responders, deployments, locations } from "@/db/schema";
import { eq, and, sql, not, inArray, desc } from "drizzle-orm";
import { getTokenFromRequest } from "@/lib/auth";
import { apiError, apiSuccess } from "@/lib/utils";

export async function GET(request: NextRequest) {
  const user = getTokenFromRequest(request);
  if (!user || (user.role !== "OPERATOR" && user.role !== "ADMIN")) {
    return apiError("Forbidden", 403);
  }

  try {
    // Active incidents
    const activeIncidents = await db
      .select({ count: sql<number>`count(*)` })
      .from(incidents)
      .where(not(inArray(incidents.status, ["RESOLVED", "CLOSED", "CANCELLED"])));

    // Critical incidents
    const criticalIncidents = await db
      .select({ count: sql<number>`count(*)` })
      .from(incidents)
      .where(and(
        eq(incidents.severity, "CRITICAL"),
        not(inArray(incidents.status, ["RESOLVED", "CLOSED", "CANCELLED"]))
      ));

    // Avg response time (from resolved incidents)
    const avgResponseTime = await db
      .select({ avg: sql<number>`avg(response_time_minutes)` })
      .from(incidents)
      .where(eq(incidents.status, "RESOLVED"));

    // Hospital occupancy average
    const hospitalOccupancy = await db
      .select({ avg: sql<number>`avg(occupancy)` })
      .from(hospitals);

    // Incidents by zone
    const incidentsByZone = await db
      .select({
        zone: locations.zone,
        count: sql<number>`count(*)`,
        critical: sql<number>`sum(case when ${incidents.severity} = 'CRITICAL' then 1 else 0 end)`,
        high: sql<number>`sum(case when ${incidents.severity} = 'HIGH' then 1 else 0 end)`,
      })
      .from(incidents)
      .leftJoin(locations, eq(incidents.locationId, locations.id))
      .groupBy(locations.zone)
      .orderBy(desc(sql`count(*)`));

    // Incident trend (last 6 months by month)
    const incidentTrend = await db
      .select({
        month: sql<string>`to_char(reported_at, 'Mon YYYY')`,
        monthNum: sql<string>`to_char(reported_at, 'YYYY-MM')`,
        count: sql<number>`count(*)`,
      })
      .from(incidents)
      .where(sql`reported_at > now() - interval '6 months'`)
      .groupBy(sql`to_char(reported_at, 'Mon YYYY'), to_char(reported_at, 'YYYY-MM')`)
      .orderBy(sql`to_char(reported_at, 'YYYY-MM')`);

    // Citizen reports summary
    const reportSummary = await db
      .select({
        status: citizenReports.status,
        count: sql<number>`count(*)`,
      })
      .from(citizenReports)
      .groupBy(citizenReports.status);

    // Recent citizen reports
    const recentReports = await db
      .select()
      .from(citizenReports)
      .orderBy(desc(citizenReports.createdAt))
      .limit(10);

    // Responder availability
    const responderAvailability = await db
      .select({
        available: sql<number>`sum(case when availability = true then 1 else 0 end)`,
        total: sql<number>`count(*)`,
      })
      .from(responders);

    return apiSuccess({
      kpis: {
        activeIncidents: Number(activeIncidents[0]?.count || 0),
        criticalIncidents: Number(criticalIncidents[0]?.count || 0),
        avgResponseTime: Math.round(Number(avgResponseTime[0]?.avg || 0) * 10) / 10,
        hospitalOccupancy: Math.round(Number(hospitalOccupancy[0]?.avg || 0) * 100),
        responderAvailable: Number(responderAvailability[0]?.available || 0),
        responderTotal: Number(responderAvailability[0]?.total || 0),
      },
      incidentsByZone,
      incidentTrend,
      reportSummary,
      recentReports,
    });
  } catch (err) {
    console.error("Dashboard error:", err);
    return apiError("Failed to load dashboard", 500);
  }
}
