import { NextRequest } from "next/server";
import { db } from "@/db";
import { incidents, locations } from "@/db/schema";
import { eq, desc, and, inArray, not } from "drizzle-orm";
import { getTokenFromRequest } from "@/lib/auth";
import { apiError, apiSuccess } from "@/lib/utils";

export async function GET(request: NextRequest) {
  const user = getTokenFromRequest(request);
  if (!user || (user.role !== "OPERATOR" && user.role !== "ADMIN")) {
    return apiError("Forbidden", 403);
  }

  const url = new URL(request.url);
  const filter = url.searchParams.get("filter") || "ALL";
  const page = parseInt(url.searchParams.get("page") || "1");
  const limit = parseInt(url.searchParams.get("limit") || "20");
  const offset = (page - 1) * limit;

  try {
    let query = db
      .select({
        incident: incidents,
        location: locations,
      })
      .from(incidents)
      .leftJoin(locations, eq(incidents.locationId, locations.id))
      .orderBy(desc(incidents.createdAt))
      .$dynamic();

    if (filter === "CRITICAL") {
      query = query.where(eq(incidents.severity, "CRITICAL"));
    } else if (filter === "NEW") {
      query = query.where(eq(incidents.status, "RECEIVED"));
    } else if (filter === "ACTIVE") {
      query = query.where(not(inArray(incidents.status, ["RESOLVED", "CLOSED", "CANCELLED"])));
    } else if (filter === "RESOLVED") {
      query = query.where(inArray(incidents.status, ["RESOLVED", "CLOSED"]));
    }

    const results = await query.limit(limit).offset(offset);

    return apiSuccess({
      incidents: results.map(r => ({ ...r.incident, location: r.location })),
      page,
      limit,
    });
  } catch (err) {
    console.error("Incidents error:", err);
    return apiError("Failed to load incidents", 500);
  }
}
