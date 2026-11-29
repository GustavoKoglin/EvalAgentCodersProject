import { nanoid } from "nanoid";
import { z } from "zod";
import { getDatabase } from "@/server/database";

export async function GET() {
  return Response.json(await getDatabase()`select id,name from project_eval.products order by lower(name),id`);
}
export async function POST(request:Request) {
  const data=z.object({name:z.string().trim().min(2).max(120)}).safeParse(await request.json().catch(()=>null));
  if(!data.success) return Response.json({error:"Invalid product name"},{status:400});
  const sql=getDatabase();
  const name=data.data.name;
  const rows=await sql`insert into project_eval.products(id,name) values (${nanoid()},${name}) on conflict do nothing returning id,name`;
  if(rows.length) return Response.json(rows[0],{status:201});
  const [existing]=await sql`select id,name from project_eval.products where lower(name)=lower(${name})`;
  return Response.json(existing);
}
