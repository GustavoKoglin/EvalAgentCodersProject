import { getDatabase } from "./database";


export async function feedbackTopics(product:string) {
  const sql = getDatabase();
  return sql<{ topic: string; mentions: number; average: number }[]>`
    select t.topic, count(*)::int as mentions, round(avg(f.rating),1)::float as average
    from project_eval.feedback f
    join (values ('conforto','confort|almofad|comfort|cushion'),('som','som|áudio|audio|grave|agudo|sound|bass|treble'),
      ('bateria','bateria|carga|battery|charg'),('conexão','bluetooth|conex|conect|connect'),('preço','preço|caro|barato|price|expensive|cheap'),('qualidade','qualidade|quality|durab'),('uso','uso|usability|fácil|easy'),('entrega','entrega|delivery|shipping'))
      as t(topic, pattern) on lower(f.comment) ~ t.pattern
    where f.product = ${product} group by t.topic order by mentions desc, t.topic
  `;
}

export async function latestDigest(product:string) {
  const [digest] = await getDatabase()`
    select digest as text, review_count as count, generated_at as generated
    from project_eval.product_digests where product=${product}
  `;
  return digest ?? null;
}
