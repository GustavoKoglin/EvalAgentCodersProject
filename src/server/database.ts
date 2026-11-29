import postgres from "postgres";

import { postgresOptions } from './postgres-options';

let connection: ReturnType<typeof postgres> | undefined;

export function getDatabase() {
  if (!connection) {
    const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
    if (!url) throw new Error("Conexão com PostgreSQL ausente.");
    connection = postgres(url, { ...postgresOptions(url), max: 2, idle_timeout: 20 });
  }
  return connection;
}
