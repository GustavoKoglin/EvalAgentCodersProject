**Português** | [English](README.en.md)

<img src="public/brand/evalagent.svg" alt="EvalAgent" width="210">

# EvalAgent · Avaliações de produtos

Plataforma da Coders University para cadastrar qualquer produto, publicar avaliações e acompanhar as notas e os resumos de cada item. A demonstração roda em HTTPS na Vercel, com PostgreSQL no Supabase.

**[Abrir cadastro](https://evalagent-xi.vercel.app/auth/sign-up) · [Abrir laboratório de avaliações](https://evalagent-xi.vercel.app/demonstracao) · [Execuções de CI](https://github.com/GustavoKoglin/EvalAgentCodersProject/actions)**

## Roteiro para o professor

1. No cadastro, envie senhas diferentes e confira o erro. Corrija, crie a conta e confirme a página de sucesso. Uma segunda tentativa com o mesmo e-mail mostra um alerta.
2. No laboratório, escolha um produto do catálogo ou adicione um pelo nome. Dê uma nota e escreva sobre sua experiência. A média e a contagem de temas são atualizadas no envio. O formulário atribui um identificador a cada avaliação para permitir uma repetição segura após falha de rede.
3. Clique em **Gerar relatório** para consultar os cadastros de hoje em UTC. Repetir a operação atualiza a mesma linha do dia. A rotina agendada na Vercel fecha o dia anterior às 01h05 UTC.
4. A síntese do agente indica quantas avaliações ela abrange. O workflow **Resumo de avaliações com Mastra** verifica diariamente às 03h27 UTC se chegaram avaliações e também permite execução manual no GitHub Actions. Runners gratuitos de repositórios públicos executam Ollama com Qwen, sem chave de provedor de IA. O agente recebe as notas agregadas e os temas reconhecidos nos comentários.
5. Acompanhe disponibilidade e tempo de resposta no [monitor do Grafana Cloud](https://gustavokoglin.grafana.net/a/grafana-synthetic-monitoring-app/checks/8352). O Grafana pede acesso à instância. As [métricas agregadas](https://evalagent-xi.vercel.app/api/metrics) podem ser consultadas diretamente.

## Desenvolvimento

```sh
bun install --frozen-lockfile
# Copie .env.example para .env.local e informe uma conexão PostgreSQL de desenvolvimento.
bun run db:migrate
bun run dev
```

Abra [localhost:3000](http://localhost:3000). As migrations são aplicadas em ordem, dentro de uma transação com lock. Para outro ambiente, informe uma conexão com permissão de DDL em `MIGRATION_DATABASE_URL`. Na produção, a aplicação usa um usuário próprio pelo pooler com TLS e sem acesso de leitura às contas. A senha de cada usuário recebe salt individual e hash bcrypt.

## Docker e testes

```sh
docker compose up --build -d
bun tests/integration.ts
```

A stack expõe a aplicação em [localhost:3420](http://localhost:3420). O PostgreSQL fica na rede interna e usa volume persistente. O serviço de migração conclui antes da inicialização da aplicação. Os testes inserem dados descartáveis e exercitam validação, concorrência, duplicidade, relatórios e autorização.

## CI, Kubernetes e entrega

Em pull requests e pushes à `main`, o GitHub Actions constrói a imagem, testa a API com PostgreSQL, valida o Terraform e aplica a configuração em um cluster Kubernetes temporário com kind. A suíte HTTP roda novamente contra o Service. Em `main`, o pipeline publica a imagem testada no GHCR, identificada pelo SHA, e avança a branch `production` por fast-forward. A Vercel publica essa branch automaticamente. O workflow confirma o SHA e a conexão com o banco em `/api/health/ready` no domínio de produção. [Workflow de integração e entrega](.github/workflows/ci.yml).

Para aplicar a infraestrutura em um cluster próprio, prepare um namespace `ressonar` com o Secret `ressonar-runtime` contendo `DATABASE_URL`. Use um PostgreSQL migrado e acessível pelos pods. O Secret fica fora do estado do Terraform. Em clusters com acesso restrito ao GHCR, configure a credencial de pull no ServiceAccount do namespace ou carregue a imagem com `kind load docker-image`.

```sh
terraform -chdir=infra/kubernetes init
terraform -chdir=infra/kubernetes plan -var=context=SEU_CONTEXTO -var=image=IMAGEM_COM_SHA
terraform -chdir=infra/kubernetes apply -var=context=SEU_CONTEXTO -var=image=IMAGEM_COM_SHA
kubectl -n ressonar port-forward service/ressonar 3422:80
```

O Deployment mantém duas réplicas com probes de vida e prontidão, limites de recursos e processo sem privilégios de root. O domínio público de avaliação atende pela Vercel.

## Observabilidade

O Grafana Cloud executa uma verificação HTTPS do cadastro a partir de São Paulo a cada dez minutos. Para explorar também os indicadores do produto, suba o painel local com uma senha administrativa definida em `GRAFANA_ADMIN_PASSWORD`:

```sh
docker compose -f observability/compose.yaml up -d
```

Abra o [painel EvalAgent local](http://127.0.0.1:3430/d/ressonar-prod). Prometheus coleta métricas reais de produção. O Blackbox Exporter testa as páginas e a prontidão da API. Os serviços de observabilidade escutam em loopback.

## Contratos HTTP

| Rota | Uso |
| --- | --- |
| `POST /api/v1/sign-up` | Cadastro com nome, sobrenome, e-mail, senha e confirmação. Devolve 201 e o Nano ID. |
| `GET /api/v1/products`, `POST /api/v1/products` | Liste os produtos ou cadastre um pelo nome. Os resumos aceitam `?product=ID`. |
| `POST /api/v1/feedback` | Avaliação com UUID, produto, nota de 1 a 5 e comentário. Use o ID devolvido pelo catálogo. |
| `GET /api/v1/automations/digest` | Estatísticas, temas e última síntese gerada. |
| `POST /api/v1/automations/digest` | Grava o resumo de uma versão da amostra com o token privado `DIGEST_SECRET`. |
| `POST /api/v1/automations/daily` | Recalcula e persiste os cadastros de hoje. |
| `GET /api/v1/automations/daily` | Fechamento do dia anterior pelo cron com `CRON_SECRET`. |
| `GET /api/health/live`, `/api/health/ready`, `/api/metrics` | Vida do processo, acesso ao banco e métricas Prometheus. |

## Materiais

[Arquitetura](ARCHITECTURE.md) · [Spec de cadastro](specs/sign-up.md) · [Modelo de spec](specs/template.md) · [Skill de design](.agents/skills/frontend-design/SKILL.md) · [Fotografia ilustrativa](https://images.unsplash.com/photo-1546435770-a3e426bf472b)

## Entrar na conta

O cadastro por e-mail abre uma sessão de sete dias. Em `/auth/login`, usuários existentes podem entrar com a senha anterior. O menu do catálogo mostra o nome e permite sair. O navegador mantém um cookie HttpOnly e o banco guarda o hash do token de sessão.

O botão **Continuar com Google** usa o SDK modular do Firebase Authentication. O backend valida o ID token com jose e as chaves públicas do Firebase para o projeto `evalagentproject`. Contas por senha continuam em PostgreSQL com bcrypt. Quem já tem conta por senha confirma a senha do EvalAgent uma vez para vincular o Google e manter a mesma conta. Para ativar Google em outro ambiente, configure `NEXT_PUBLIC_FIREBASE_API_KEY` antes do build e adicione o host em **Authentication → Configurações → Domínios autorizados** no Firebase.
