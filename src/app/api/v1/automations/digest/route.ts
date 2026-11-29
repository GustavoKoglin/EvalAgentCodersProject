import { timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { demoProduct, productSummary } from "@/server/automation";
import { getDatabase } from "@/server/database";
import { feedbackTopics, latestDigest } from "@/server/digest";

export async function GET() {
  const [stats, topics, digest] = await Promise.all([productSummary(), feedbackTopics(), latestDigest()]);
  return Response.json({ product: demoProduct, stats, topics, digest }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const key = process.env.DIGEST_SECRET;
  const actual = Buffer.from(request.headers.get("authorization") || "");
  const expected = Buffer.from("Bearer " + key);
  if (!key || actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
    return Response.json({ error: "Autorização necessária." }, { status: 401 });
  }
  const data = z.object({ count: z.number().int().positive(), text: z.string().trim().min(5).max(1500) })
    .safeParse(await request.json().catch(() => null));
  if (!data.success) return Response.json({error:"Resumo inválido."},{status:400});
  const {count, text} = data.data;
  const sql = getDatabase();
  const saved = await sql`
    insert into project_eval.product_digests (product,review_count,digest)
    select ${demoProduct},${count},${text} where (select count(*) from project_eval.feedback where product=${demoProduct})=${count}
    on conflict (product) do update set review_count=excluded.review_count, digest=excluded.digest, generated_at=now()
    where project_eval.product_digests.review_count < excluded.review_count returning product
  `;
  return Response.json({saved: saved.length === 1});
}
