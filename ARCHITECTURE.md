# Ressonar

Plataforma de avaliação de produtos da Coders University. A primeira entrega é o cadastro. Cada nova funcionalidade parte de uma especificação em `specs/`.

## Fluxo do cadastro

1. O App Router serve o formulário em português. React Hook Form e Zod verificam os campos. Os componentes shadcn/ui e o Tailwind dão suporte à interface.
2. Uma mutation do TanStack Query envia JSON ao Route Handler. O handler traduz o resultado da procedure tRPC para os status HTTP definidos na spec.
3. A procedure usa o mesmo esquema de validação, gera o ID e calcula bcrypt com custo 12. O formato do hash incorpora o salt individual.
4. O servidor acessa PostgreSQL usando SQL parametrizado. A restrição de unicidade de e-mail resolve a concorrência no banco. A API devolve apenas o ID.
5. A interface abre a confirmação de sucesso ou exibe o erro preservando os dados para correção.

## Ambientes

Bun gerencia dependências, scripts e migrations. Os handlers Next.js usam o runtime Node.js compatível com bcrypt na Vercel. O banco de desenvolvimento aceita PostgreSQL local. Para a entrega hospedada, o Supabase fornece PostgreSQL com TLS e a Vercel fornece HTTPS. A conexão fica em variável privada do servidor.

## Automações e observabilidade

A API persiste avaliações e relatórios diários. O worker Mastra usa Ollama no GitHub Actions. A Vercel agenda o fechamento em UTC. O Grafana Cloud verifica o cadastro por HTTPS e o Prometheus local coleta as métricas agregadas. Consulte o README para reproduzir a entrega em Docker e Kubernetes.
