import { getDatabase } from "@/server/database";

export const dynamic = "force-dynamic";
export async function GET() {
  try {
    await getDatabase()`select 1 from project_eval.daily_reports limit 0`;
    return Response.json({ status: "ready", commit: process.env.VERCEL_GIT_COMMIT_SHA });
  } catch {
    return Response.json({ status: "unavailable" }, { status: 503 });
  }
}
