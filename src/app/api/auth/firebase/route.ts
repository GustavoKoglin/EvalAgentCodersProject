import { createRemoteJWKSet, errors, jwtVerify } from "jose";
import { NextResponse } from "next/server";
import bcrypt from "bcrypt";
import { nanoid } from "nanoid";
import { z } from "zod";
import { getDatabase } from "@/server/database";
import { setSession, startSession } from "@/server/session";

const project = "evalagentproject";
const keys = createRemoteJWKSet(new URL(
  "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"
));
const googleIdentity = z.object({
  sub: z.string().min(1).max(128),
  email: z.email().max(254),
  email_verified: z.literal(true),
  name: z.string().optional(),
  firebase: z.object({ sign_in_provider: z.literal("google.com") }),
  auth_time: z.number().int().positive()
});

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return new Response(null, { status: 415 });
  }
  const data = await request.json().catch(() => null);
  if (typeof data?.token !== "string" || data.token.length > 16000) {
    return new Response(null, { status: 400 });
  }
  let payload;
  try {
    ({ payload } = await jwtVerify(data.token, keys, {
      issuer: `https://securetoken.google.com/${project}`,
      audience: project,
      algorithms: ["RS256"],
      requiredClaims: ["exp", "iat", "sub"],
      maxTokenAge: "1 hour"
    }));
  } catch (error) {
    if (error instanceof errors.JOSEError && !(error instanceof errors.JWKSTimeout)) {
      return new Response(null, { status: 401 });
    }
    return new Response(null, { status: 503 });
  }
  const identity = googleIdentity.safeParse(payload);
  if (!identity.success) return new Response(null, { status: 401 });
  const claims = identity.data;
  const age = Date.now() / 1000 - claims.auth_time;
  if (age < -5 || age > 300) return new Response(null, { status: 401 });

  const names = (claims.name?.trim() || claims.email).split(/\s+/);
  const sql = getDatabase();
  const [row] = await sql`select project_eval.google_login(
    ${claims.sub}, ${claims.email.toLowerCase()}, ${names[0].slice(0, 100)},
    ${names.slice(1).join(" ").slice(0, 100) || "—"}, ${nanoid()}) as id`;
  let accountId = row.id;
  if (!accountId) {
    const email = claims.email.toLowerCase();
    const [account] = await sql`select * from project_eval.password_login(${email})`;
    if (!account?.password_hash || data.linkAccount !== true) {
      return NextResponse.json({ error: "account_conflict" }, { status: 409 });
    }
    if (data.password === undefined) {
      return NextResponse.json({ status: "confirm_password", email });
    }
    if (typeof data.password !== "string" || !data.password.length ||
        Buffer.byteLength(data.password) > 72 || data.password.includes("\0") ||
        !(await bcrypt.compare(data.password, account.password_hash))) {
      return NextResponse.json({ error: "incorrect_password" }, { status: 401 });
    }
    const [result] = await sql`select project_eval.link_google(
      ${account.id}, ${email}, ${claims.sub}, ${account.password_hash}) as linked`;
    if (!result.linked) return NextResponse.json({ error: "account_conflict" }, { status: 409 });
    accountId = account.id;
  }
  return setSession(NextResponse.json({ ok: true }), await startSession(accountId), request.url);
}
