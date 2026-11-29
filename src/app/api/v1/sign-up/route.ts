import { setSession } from "@/server/session";
import { NextResponse } from "next/server";
import { TRPCError } from "@trpc/server";
import { accountApi } from "@/server/accounts";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let body;
  try {
    if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
      throw new Error("Tipo inválido");
    }
    body = await request.json();
  } catch {
    return Response.json({ error: "Envie os dados em JSON válido." }, { status: 400 });
  }

  try {
    const account = await accountApi.signUp(body);
    return setSession(NextResponse.json({id:account.id}, { status: 201 }),account.token,request.url);
  } catch (error) {
    if (error instanceof TRPCError) {
      if (error.code === "CONFLICT") return Response.json({ error: error.message }, { status: 400 });
      if (error.code === "BAD_REQUEST") {
        return Response.json({ error: "Confira os campos do cadastro e tente novamente." }, { status: 400 });
      }
    }
    return Response.json({ error: "Não foi possível concluir o cadastro agora. Tente novamente em instantes." }, { status: 503 });
  }
}
