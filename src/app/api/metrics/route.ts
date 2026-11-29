import { productSummary } from "@/server/automation";

export const dynamic = "force-dynamic";
export async function GET() {
  const { total, positive, negative } = await productSummary();
  return new Response([
    "# HELP ressonar_reviews Stored product reviews.", "# TYPE ressonar_reviews gauge",
    "ressonar_reviews " + total,
    "# HELP ressonar_ratings Reviews by rating band.", "# TYPE ressonar_ratings gauge",
    'ressonar_ratings{band="positive"} '+positive, 'ressonar_ratings{band="negative"} '+negative,
    'ressonar_ratings{band="neutral"} '+(total-positive-negative), ""
  ].join("\n"), {headers:{"Content-Type":"text/plain; version=0.0.4; charset=utf-8","Cache-Control":"no-store"}});
}
