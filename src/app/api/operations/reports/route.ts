import { NextRequest } from "next/server";
import { db } from "@/db";
import { citizenReports, users, incidents } from "@/db/schema";
import { eq, desc, sql } from "drizzle-orm";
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
        report: citizenReports,
        citizen: { name: users.name, email: users.email, phone: users.phone },
      })
      .from(citizenReports)
      .leftJoin(users, eq(citizenReports.citizenId, users.id))
      .orderBy(desc(citizenReports.createdAt))
      .$dynamic();

    if (filter === "NEW") {
      query = query.where(eq(citizenReports.status, "RECEIVED"));
    } else if (filter === "NEEDS_REVIEW") {
      query = query.where(eq(citizenReports.status, "VERIFIED"));
    } else if (filter === "ACTIVE") {
      query = query.where(eq(citizenReports.status, "EN_ROUTE"));
    } else if (filter === "RESOLVED") {
      query = query.where(eq(citizenReports.status, "RESOLVED"));
    }

    const results = await query.limit(limit).offset(offset);

    return apiSuccess({
      reports: results.map(r => ({ ...r.report, citizen: r.citizen })),
    });
  } catch (err) {
    console.error("Reports error:", err);
    return apiError("Failed to load reports", 500);
  }
}
