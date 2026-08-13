import { pool } from "@/db";

export async function GET() {
  try {
    await pool.query("SELECT 1");
    return Response.json({
      status: "ok",
      database: "connected",
      timestamp: new Date().toISOString(),
      version: "1.0.0",
      app: "ResQNet AI",
    });
  } catch {
    return Response.json({ status: "error", database: "disconnected" }, { status: 500 });
  }
}
