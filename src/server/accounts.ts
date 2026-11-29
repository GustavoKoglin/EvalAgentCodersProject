import { newToken, tokenHash } from "./session";
import { initTRPC, TRPCError } from "@trpc/server";
import bcrypt from "bcrypt";
import { nanoid } from "nanoid";
import postgres from "postgres";
import { signUpSchema } from "@/lib/sign-up";
import { getDatabase } from "./database";

const t = initTRPC.create();

const accounts = t.router({
  signUp: t.procedure.input(signUpSchema).mutation(async ({ input }) => {
    const sql = getDatabase();
    const id = nanoid();
    const passwordHash = await bcrypt.hash(input.password, 12);
    const token = newToken();
    try {
      await sql.begin(async tx => {
      await tx`
        insert into public.accounts (id, first_name, last_name, email, password_hash)
        values (${id}, ${input.firstName}, ${input.lastName}, ${input.email}, ${passwordHash})
      `;
      await tx`insert into project_eval.sessions(token_hash,account_id) values (${tokenHash(token)},${id})`;
      });
    } catch (error) {
      if (error instanceof postgres.PostgresError && error.code === "23505" && error.constraint_name === "accounts_email_key") {
        throw new TRPCError({ code: "CONFLICT", message: "Não foi possível usar este e-mail. Confira o endereço informado." });
      }
      throw error;
    }
    return { id, token };
  })
});

export const accountApi = accounts.createCaller({});
