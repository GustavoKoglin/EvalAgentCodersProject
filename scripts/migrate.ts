import { readdir, readFile } from "node:fs/promises";
import postgres from "postgres";
import { postgresOptions } from "../src/server/postgres-options";

const url = process.env.MIGRATION_DATABASE_URL || process.env.DATABASE_URL || process.env.POSTGRES_URL_NON_POOLING || process.env.POSTGRES_URL;
if (!url) throw new Error("Configure a URL do PostgreSQL antes da migração.");
const sql = postgres(url, { ...postgresOptions(url), max: 1 });
const directory = new URL("../supabase/migrations/", import.meta.url);
try {
  const files = (await readdir(directory)).filter(file => /^\d+_.+\.sql$/.test(file)).sort();
  await sql.begin(async tx => {
    await tx`select pg_advisory_xact_lock(187497352)`;
    await tx`create schema if not exists project_eval`;
    await tx`create table if not exists project_eval.migrations (version text primary key)`;
    for (const file of files) {
      const version = file.slice(0, -4);
      if ((await tx`select version from project_eval.migrations where version = ${version}`).length) continue;
      await tx.unsafe(await readFile(new URL(file, directory), "utf8"));
      await tx`insert into project_eval.migrations (version) values (${version})`;
    }
  });
  console.log("Migrações verificadas.");
} finally {
  await sql.end();
}
