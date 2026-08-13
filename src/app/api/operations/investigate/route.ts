import { NextRequest } from "next/server";
import { getTokenFromRequest } from "@/lib/auth";
import { apiError } from "@/lib/utils";
import { runInvestigation } from "@/lib/demo-agent";
import { z } from "zod";

const investigateSchema = z.object({
  question: z.string().min(3).max(1000),
});

export async function POST(request: NextRequest) {
  const user = getTokenFromRequest(request);
  if (!user || (user.role !== "OPERATOR" && user.role !== "ADMIN")) {
    return apiError("Forbidden", 403);
  }

  try {
    const body = await request.json();
    const parsed = investigateSchema.safeParse(body);
    if (!parsed.success) return apiError("Invalid question", 400);

    const { question } = parsed.data;
    const result = await runInvestigation(question);

    return Response.json({ success: true, result }, { status: 200 });
  } catch (err) {
    console.error("Investigation error:", err);
    return apiError("Investigation failed. Please try again.", 500);
  }
}
