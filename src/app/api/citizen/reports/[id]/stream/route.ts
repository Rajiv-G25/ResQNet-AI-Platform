import { NextRequest } from "next/server";
import { db } from "@/db";
import { citizenReports, incidentUpdates } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { getTokenFromRequest } from "@/lib/auth";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = getTokenFromRequest(request);
  if (!user) return new Response("Unauthorized", { status: 401 });

  const { id } = await params;

  const encoder = new TextEncoder();
  let lastStatus = "";

  const stream = new ReadableStream({
    async start(controller) {
      const send = (data: object) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
      };

      // Initial data
      try {
        let report;
        if (id.startsWith("RQ-")) {
          const [r] = await db.select().from(citizenReports).where(eq(citizenReports.reportId, id));
          report = r;
        } else {
          const [r] = await db.select().from(citizenReports).where(eq(citizenReports.id, parseInt(id)));
          report = r;
        }

        if (!report) {
          send({ error: "Report not found" });
          controller.close();
          return;
        }

        if (user.role === "CITIZEN" && report.citizenId !== user.userId) {
          send({ error: "Forbidden" });
          controller.close();
          return;
        }

        lastStatus = report.status;

        const updates = await db
          .select()
          .from(incidentUpdates)
          .where(eq(incidentUpdates.reportId, report.id))
          .orderBy(incidentUpdates.createdAt);

        send({ type: "initial", report, updates });

        // Poll for updates
        const interval = setInterval(async () => {
          try {
            let current;
            if (id.startsWith("RQ-")) {
              const [r] = await db.select().from(citizenReports).where(eq(citizenReports.reportId, id));
              current = r;
            } else {
              const [r] = await db.select().from(citizenReports).where(eq(citizenReports.id, parseInt(id)));
              current = r;
            }

            if (current && current.status !== lastStatus) {
              lastStatus = current.status;
              const [latestUpdate] = await db
                .select()
                .from(incidentUpdates)
                .where(eq(incidentUpdates.reportId, current.id))
                .orderBy(desc(incidentUpdates.createdAt))
                .limit(1);

              send({ type: "update", report: current, latestUpdate });
            }
          } catch {
            // ignore
          }
        }, 10000);

        request.signal.addEventListener("abort", () => {
          clearInterval(interval);
          controller.close();
        });
      } catch {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      "Connection": "keep-alive",
    },
  });
}
