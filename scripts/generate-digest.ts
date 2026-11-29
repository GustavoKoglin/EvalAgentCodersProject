import { Agent } from "@mastra/core/agent";
import { createOpenAICompatible } from "@ai-sdk/openai-compatible";

const endpoint = new URL("/api/v1/automations/digest", process.env.APP_URL);
const dataResponse = await fetch(endpoint);
if (!dataResponse.ok) throw new Error("Falha ao ler indicadores do produto.");
const { stats, topics, digest } = await dataResponse.json();
if (stats.total === 0 || stats.total === digest?.count) {
  console.log("Resumo já atualizado ou produto sem avaliações.");
} else {
  const secret = process.env.DIGEST_SECRET;
  if (!secret) throw new Error("Configure DIGEST_SECRET.");
  const provider = createOpenAICompatible({name:"ollama",baseURL:process.env.OLLAMA_URL || "http://127.0.0.1:11434/v1"});
  const agent = new Agent({
    id:"resumo-do-produto", name:"Analista de avaliações",
    instructions:"Escreva em português do Brasil. Resuma os dados de avaliações recebidos em no máximo três frases. Use apenas os números e temas fornecidos. Menções não indicam por si sós elogio ou reclamação. Responda apenas com o resumo.",
    model:provider.chatModel(process.env.OLLAMA_MODEL || "qwen2.5:1.5b")
  });
  const result = await agent.generate(JSON.stringify({ produto:"Fones de ouvido sem fio", estatisticas:stats, temas:topics }), { modelSettings:{ temperature:0, maxOutputTokens:220 } });
  const response = await fetch(endpoint, {method:"POST",headers:{ "Content-Type":"application/json", Authorization:"Bearer " + secret },
    body:JSON.stringify({count:stats.total,text:result.text.trim()})});
  if (!response.ok) throw new Error("Falha ao persistir resumo gerado.");
  console.log("Resumo processado.", await response.json());
}
