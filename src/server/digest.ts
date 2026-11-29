import { getDatabase } from "./database";
import { demoProduct } from "./automation";

export async function feedbackTopics() {
  const sql = getDatabase();
  return sql<{ topic: string; mentions: number; average: number }[]>`
    select t.topic, count(*)::int as mentions, round(avg(f.rating),1)::float as average
    from project_eval.feedback f
    join (values ('conforto','confort|almofad|comfort|cushion'),('som','som|áudio|audio|grave|agudo|sound|bass|treble'),
      ('bateria','bateria|carga|battery|charg'),('conexão','bluetooth|conex|conect|connect'),('preço','preço|caro|barato|price|expensive|cheap'))
      as t(topic, pattern) on lower(f.comment) ~ t.pattern
    where f.product = ${demoProduct} group by t.topic order by mentions desc, t.topic
  `;
}

export async function latestDigest() {
  const [digest] = await getDatabase()`
    select digest as text, review_count as count, generated_at as generated
    from project_eval.product_digests where product=${demoProduct}
  `;
  return digest ?? null;
}
