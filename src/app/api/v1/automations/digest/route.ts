import { timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { demoProduct, productSummary } from "@/server/automation";
import { getDatabase } from "@/server/database";
import { feedbackTopics, latestDigest } from "@/server/digest";

export async function GET(request:Request) {
  const product=new URL(request.url).searchParams.get('product') ?? demoProduct;
  if (!(await getDatabase()`select id from project_eval.products where id=${product}`).length) return Response.json({error:'Product not found'},{status:404});
  const [stats, topics, digest] = await Promise.all([productSummary(product), feedbackTopics(product), latestDigest(product)]);
  return Response.json({ product, stats, topics, digest }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const key = process.env.DIGEST_SECRET;
  const actual = Buffer.from(request.headers.get("authorization") || "");
  const expected = Buffer.from("Bearer " + key);
  if (!key || actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
    return Response.json({ error: "Autorização necessária." }, { status: 401 });
  }
  const data = z.object({ product:z.string().min(1).max(64).default(demoProduct), count: z.number().int().positive(), text: z.string().trim().min(5).max(1500) })
    .safeParse(await request.json().catch(() => null));
  if (!data.success) return Response.json({error:"Resumo inválido."},{status:400});
  const {product,count, text} = data.data;
  const sql = getDatabase();
  const saved = await sql`
    insert into project_eval.product_digests (product,review_count,digest)
    select ${product},${count},${text} where (select count(*) from project_eval.feedback where product=${product})=${count}
    on conflict (product) do update set review_count=excluded.review_count, digest=excluded.digest, generated_at=now()
    where project_eval.product_digests.review_count < excluded.review_count returning product
  `;
  return Response.json({saved: saved.length === 1});
}
