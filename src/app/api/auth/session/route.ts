import {cookies} from "next/headers";
import {NextResponse} from "next/server";
import {currentUser,sessionKey,tokenHash} from "@/server/session";
import {getDatabase} from "@/server/database";
export async function GET(){
  return NextResponse.json({user:await currentUser()},{headers:{"Cache-Control":"no-store"}});
}
export async function DELETE(request:Request){
  if(request.headers.get("origin") && request.headers.get("origin")!==new URL(request.url).origin)return new Response(null,{status:403});
  const token=(await cookies()).get(sessionKey)?.value;
  if(token)await getDatabase()`delete from project_eval.sessions where token_hash=${tokenHash(token)}`;
  const response=NextResponse.json({ok:true});response.cookies.delete(sessionKey);return response;
}
