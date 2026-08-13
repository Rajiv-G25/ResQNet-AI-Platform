import { NextRequest } from "next/server";
import { db } from "@/db";
import { incidents, hospitals, ambulances, responders, locations } from "@/db/schema";
import { eq, not, inArray } from "drizzle-orm";
import { getTokenFromRequest } from "@/lib/auth";
import { apiError, apiSuccess } from "@/lib/utils";

export async function GET(request: NextRequest) {
  const user = getTokenFromRequest(request);
  if (!user || (user.role !== "OPERATOR" && user.role !== "ADMIN")) {
    return apiError("Forbidden", 403);
  }

  const allLocations = await db.select().from(locations);
  const activeIncidents = await db.select({ i: incidents, l: locations })
    .from(incidents)
    .leftJoin(locations, eq(incidents.locationId, locations.id))
    .where(not(inArray(incidents.status, ["RESOLVED", "CLOSED", "CANCELLED"])))
    .limit(100);

  const allHospitals = await db.select({ h: hospitals, l: locations })
    .from(hospitals)
    .leftJoin(locations, eq(hospitals.locationId, locations.id));

  const allAmbulances = await db.select({ a: ambulances, l: locations })
    .from(ambulances)
    .leftJoin(locations, eq(ambulances.locationId, locations.id));

  return apiSuccess({
    locations: allLocations,
    incidents: activeIncidents.map(r => ({ ...r.i, location: r.l })),
    hospitals: allHospitals.map(r => ({ ...r.h, location: r.l })),
    ambulances: allAmbulances.map(r => ({ ...r.a, location: r.l })),
  });
}
