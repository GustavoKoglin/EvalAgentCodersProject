import { z } from "zod";
import { getDatabase } from "@/server/database";
import { demoProduct, productSummary } from "@/server/automation";

const schema = z.object({
  id: z.uuid(), product: z.string().min(1).max(64), rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(3).max(500)
});

export async function GET(request: Request) {
  return Response.json(await productSummary(new URL(request.url).searchParams.get('product') ?? demoProduct), { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Escolha uma nota e escreva de 3 a 500 caracteres." }, { status: 400 });
  const { id, product, rating, comment } = parsed.data;
  const sql = getDatabase();
  if (!(await sql`select id from project_eval.products where id=${product}`).length) return Response.json({error:"Product not found"},{status:404});
  const rows = await sql`insert into project_eval.feedback (id, product, rating, comment)
    values (${id}, ${product}, ${rating}, ${comment}) on conflict (id) do nothing returning id`;
  if (!rows.length) {
    const prior = await sql`select id from project_eval.feedback where id=${id} and product=${product} and rating=${rating} and comment=${comment}`;
    if (!prior.length) return Response.json({error: "Esta avaliação já foi enviada com outros dados."}, {status:409});
  }
  return Response.json(await productSummary(product), { status: rows.length ? 201 : 200 });
}
