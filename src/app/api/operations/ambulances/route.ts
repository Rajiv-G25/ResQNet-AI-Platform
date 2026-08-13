import { NextRequest } from "next/server";
import { db } from "@/db";
import { ambulances, locations } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getTokenFromRequest } from "@/lib/auth";
import { apiError, apiSuccess } from "@/lib/utils";

export async function GET(request: NextRequest) {
  const user = getTokenFromRequest(request);
  if (!user || (user.role !== "OPERATOR" && user.role !== "ADMIN")) {
    return apiError("Forbidden", 403);
  }

  const results = await db
    .select({ ambulance: ambulances, location: locations })
    .from(ambulances)
    .leftJoin(locations, eq(ambulances.locationId, locations.id));

  return apiSuccess({
    ambulances: results.map(r => ({ ...r.ambulance, location: r.location })),
  });
}
