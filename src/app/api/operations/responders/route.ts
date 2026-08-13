import { NextRequest } from "next/server";
import { db } from "@/db";
import { responders, locations } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getTokenFromRequest } from "@/lib/auth";
import { apiError, apiSuccess } from "@/lib/utils";

export async function GET(request: NextRequest) {
  const user = getTokenFromRequest(request);
  if (!user || (user.role !== "OPERATOR" && user.role !== "ADMIN")) {
    return apiError("Forbidden", 403);
  }

  const results = await db
    .select({ responder: responders, location: locations })
    .from(responders)
    .leftJoin(locations, eq(responders.locationId, locations.id));

  return apiSuccess({
    responders: results.map(r => ({ ...r.responder, location: r.location })),
  });
}
