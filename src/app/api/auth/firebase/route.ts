import {getApps,initializeApp} from "firebase-admin/app";
import {getAuth} from "firebase-admin/auth";
import {NextResponse} from "next/server";
import {nanoid} from "nanoid";
import {getDatabase} from "@/server/database";
import {setSession,startSession} from "@/server/session";

export async function POST(request:Request){
  if(!request.headers.get("content-type")?.startsWith("application/json"))return new Response(null,{status:415});
  const data=await request.json().catch(()=>null);
  if(typeof data?.token!=="string"||data.token.length>16000)return new Response(null,{status:400});
  const app=getApps()[0]??initializeApp({projectId:"evalagentproject"});
  const claims=await getAuth(app).verifyIdToken(data.token).catch(()=>null);
  if(!claims || claims.firebase.sign_in_provider!=="google.com"||!claims.email_verified||!claims.email||Date.now()/1000-claims.auth_time>300)return new Response(null,{status:401});
  const names=String(claims.name||claims.email).trim().split(/\s+/);
  const [row]=await getDatabase()`select project_eval.google_login(${claims.uid},${claims.email.toLowerCase()},${names[0].slice(0,100)},${names.slice(1).join(" ").slice(0,100)||"—"},${nanoid()}) as id`;
  if(!row.id)return new Response(null,{status:409});
  return setSession(NextResponse.json({ok:true}),await startSession(row.id),request.url);
}
