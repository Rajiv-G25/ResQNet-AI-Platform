import { NextRequest } from "next/server";
import { db } from "@/db";
import { incidents, locations, deployments, responders } from "@/db/schema";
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
  const incidentId = parseInt(id);

  const [incident] = await db
    .select()
    .from(incidents)
    .where(eq(incidents.id, incidentId));

  if (!incident) return apiError("Incident not found", 404);

  const [location] = await db.select().from(locations).where(eq(locations.id, incident.locationId));

  const deploys = await db
    .select({ deployment: deployments, responder: responders })
    .from(deployments)
    .leftJoin(responders, eq(deployments.responderId, responders.id))
    .where(eq(deployments.incidentId, incidentId));

  return apiSuccess({
    incident: { ...incident, location },
    deployments: deploys.map(d => ({ ...d.deployment, responder: d.responder })),
  });
}
