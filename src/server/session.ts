import {createHash,randomBytes} from "node:crypto";
import {cookies} from "next/headers";
import {NextResponse} from "next/server";
import {getDatabase} from "./database";
export const sessionKey="ressonar_session";
export const tokenHash=(value:string)=>createHash("sha256").update(value).digest("hex");
export const newToken=()=>randomBytes(32).toString("base64url");
export function setSession(response:NextResponse,token:string,url:string){
  response.cookies.set(sessionKey,token,{httpOnly:true,secure:new URL(url).protocol==="https:",sameSite:"lax",path:"/",maxAge:604800});
  return response;
}
export async function startSession(id:string){
  const token=newToken();
  await getDatabase()`insert into project_eval.sessions(token_hash,account_id) values (${tokenHash(token)},${id})`;
  return token;
}
export async function currentUser(){
  const token=(await cookies()).get(sessionKey)?.value;
  if(!token)return null;
  const [user]=await getDatabase()`select * from project_eval.session_user(${tokenHash(token)})`;
  return user??null;
}
