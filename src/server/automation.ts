import { getDatabase } from "./database";

export const demoProduct = "fones-sem-fio";

export async function productSummary(product:string|null = null) {
  const sql = getDatabase();
  const [summary] = await sql`
    select count(*)::int as total, round(avg(rating), 1)::float as average,
      count(*) filter (where rating >= 4)::int as positive,
      count(*) filter (where rating <= 2)::int as negative
    from project_eval.feedback where (${product}::text is null or product = ${product})
  `;
  return { total: Number(summary.total), average: summary.average as number | null,
    positive: Number(summary.positive), negative: Number(summary.negative) };
}

export async function dailyReport(previousDay: boolean) {
  const sql = getDatabase();
  const offset = previousDay ? 1 : 0;
  const [row] = await sql`
    select day::text, project_eval.refresh_registrations(day) as registrations
    from (select (now() at time zone 'UTC')::date - ${offset}::int as day) d
  `;
  return { day: row.day as string, registrations: row.registrations as number };
}
