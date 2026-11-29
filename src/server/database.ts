import postgres from "postgres";
import { after } from "next/server";
import { postgresOptions } from "./postgres-options";

let local: ReturnType<typeof postgres> | undefined;
export function getDatabase() {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!url) throw new Error("Conexão com PostgreSQL ausente.");
  const connect = () => postgres(url, { ...postgresOptions(url), max: 2, idle_timeout: 10, queue_timeout: 10 });
  if (process.env.VERCEL === "1") {
    const sql = connect();
    after(() => sql.end({timeout: 2}));
    return sql;
  }
  return local ??= connect();
}
