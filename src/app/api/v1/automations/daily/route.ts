import { timingSafeEqual } from "node:crypto";
import { dailyReport } from "@/server/automation";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const actual = Buffer.from(request.headers.get("authorization") || "");
  const expected = Buffer.from("Bearer " + secret);
  if (!secret || expected.length !== actual.length || !timingSafeEqual(actual, expected)) {
    return Response.json({ error: "Autorização necessária." }, { status: 401 });
  }
  return Response.json(await dailyReport(true));
}

// A demonstração pública recalcula somente a contagem agregada de hoje.
export async function POST() {
  return Response.json(await dailyReport(false));
}
