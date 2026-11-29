import {NextResponse} from "next/server";
import bcrypt from "bcrypt";
import {z} from "zod";
import {getDatabase} from "@/server/database";
import {startSession,setSession} from "@/server/session";

export async function POST(request:Request){
  if (!request.headers.get("content-type")?.startsWith("application/json")) return new Response(null,{status:415});
  const input=z.object({email:z.string().trim().toLowerCase().email().max(254),password:z.string().min(1).max(72).refine(s=>Buffer.byteLength(s)<=72&&!s.includes("\0"))}).safeParse(await request.json().catch(()=>null));
  if(!input.success)return new Response(null,{status:400});
  const [account]=await getDatabase()`select * from project_eval.password_login(${input.data.email})`;
  const matches=await bcrypt.compare(input.data.password,account?.password_hash || "$2b$12$8f6jru0MvtJsF5.MlvzL4uN2fS.5I9bZ1H2aNIE8rPK3C41XGZ.Pa");
  if(!account?.password_hash || !matches)return new Response(null,{status:401});
  return setSession(NextResponse.json({ok:true}),await startSession(account.id),request.url);
}
