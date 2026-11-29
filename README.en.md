[Português](README.md) | **English**

<img src="public/brand/evalagent.svg" alt="EvalAgent" width="210">

# EvalAgent · Product reviews

A Coders University product review platform. Create an account, add and review any product, and inspect the results of the automations. The public application runs on Vercel with PostgreSQL hosted by Supabase. Choose **English** or **Português** at the top of any page. The browser remembers the selection.

**[Create an account](https://evalagent-xi.vercel.app/auth/sign-up) · [Review lab](https://evalagent-xi.vercel.app/demonstracao) · [CI runs](https://github.com/GustavoKoglin/EvalAgentCodersProject/actions)**

## Walkthrough for the instructor

1. Try registering with two different passwords. Correct the confirmation and submit. A successful registration opens the confirmation page. Trying the same email again shows an error.
2. In the review lab, select any existing product or add one by name, then rate it and write a comment. Submitting updates the average rating and topic counts. Each submission has a UUID so a network retry can safely repeat it.
3. Choose **Generate report** to see today’s registration count in UTC. Running the report again updates the same row. Vercel Cron closes the previous UTC day at 01:05 UTC daily.
4. The AI summary identifies how many reviews it covers. The **Resumo de avaliações com Mastra** GitHub workflow checks for new reviews at 03:27 UTC daily and supports manual runs. Mastra calls a Qwen model through Ollama on the runner. The model receives aggregated ratings and recognized topics. Generated summaries are written in Portuguese.
5. The [Grafana Cloud monitor](https://gustavokoglin.grafana.net/a/grafana-synthetic-monitoring-app/checks/8352) measures registration page availability and response times. Access requires a Grafana account with permission on the stack. [Aggregated metrics](https://evalagent-xi.vercel.app/api/metrics) are also available online.

## Development

Copy `.env.example` to `.env.local` and set `DATABASE_URL` to a development PostgreSQL database.

```sh
bun install --frozen-lockfile
bun run db:migrate
bun run dev
```

Open [localhost:3000](http://localhost:3000). Migrations run in order under a transaction lock. Set `MIGRATION_DATABASE_URL` when DDL needs a separate connection. Production connects through a TLS pooler with a dedicated application role. Passwords are salted and hashed with bcrypt.

## Docker and integration tests

```sh
docker compose up --build -d
bun tests/integration.ts
```

Open [localhost:3420](http://localhost:3420). PostgreSQL uses a persistent volume on the internal network. The migration container finishes before the app starts. Integration tests create disposable data and check validation, concurrent requests, duplicates, reports and authorization.

## Continuous delivery and Kubernetes

The [CI workflow](.github/workflows/ci.yml) builds the image on pull requests and pushes to main, tests it against PostgreSQL, validates Terraform and applies it to an ephemeral kind cluster. It runs the HTTP suite again against the Kubernetes Service. Successful main builds publish the tested image to GHCR with its commit SHA and advance the production branch by fast-forward. Vercel automatically deploys this branch. The workflow checks the commit SHA and database readiness at `/api/health/ready` on the production domain.

For your own cluster, create a `ressonar` namespace and a `ressonar-runtime` Secret containing `DATABASE_URL`. The database must be migrated and reachable from the pods. The secret stays outside Terraform state. Configure a registry pull credential for private images or load a local image using `kind load docker-image`.

```sh
terraform -chdir=infra/kubernetes init
terraform -chdir=infra/kubernetes plan -var=context=YOUR_CONTEXT -var=image=IMAGE_WITH_SHA
terraform -chdir=infra/kubernetes apply -var=context=YOUR_CONTEXT -var=image=IMAGE_WITH_SHA
kubectl -n ressonar port-forward service/ressonar 3422:80
```

The Deployment uses two non-root replicas, resource limits, liveness and readiness probes. The public evaluation site is hosted on Vercel.

## Observability

Grafana Cloud checks the registration URL from São Paulo every ten minutes. To inspect product metrics locally, set `GRAFANA_ADMIN_PASSWORD` and run:

```sh
docker compose -f observability/compose.yaml up -d
```

Open the [local Grafana dashboard](http://127.0.0.1:3430/d/ressonar-prod). Prometheus collects production metrics and Blackbox Exporter checks the pages and API readiness. Services bind to loopback.

## HTTP API

| Route | Purpose |
| --- | --- |
| `POST /api/v1/sign-up` | Register with first name, last name, email, password and confirmation. Returns HTTP 201 and a Nano ID. |
| `GET /api/v1/products`, `POST /api/v1/products` | List products or add one by name. Summary endpoints accept `?product=ID`. |
| `POST /api/v1/feedback` | Submit a UUID, product, rating from 1 to 5 and comment. Use the ID returned by the catalog. |
| `GET /api/v1/automations/digest` | Read statistics, topics and the latest AI summary. |
| `POST /api/v1/automations/digest` | Store a versioned summary using the private `DIGEST_SECRET`. |
| `POST /api/v1/automations/daily` | Recalculate and persist today's registration count. |
| `GET /api/v1/automations/daily` | Close the previous UTC day using `CRON_SECRET`. |
| `GET /api/health/live`, `/api/health/ready`, `/api/metrics` | Process liveness, database readiness and Prometheus metrics. |

[Architecture](ARCHITECTURE.md) · [Registration specification](specs/sign-up.md) · [Specification template](specs/template.md) · [Design skill](.agents/skills/frontend-design/SKILL.md) · [Illustrative photograph](https://images.unsplash.com/photo-1546435770-a3e426bf472b)

## Sign in

Email registration starts a seven-day session. Existing users can sign in with their original password at `/auth/login`. The catalog shows the signed-in name and a sign-out control. The browser holds an HttpOnly cookie and the database stores a hash of the token.

**Continue with Google** uses the modular Firebase Authentication SDK. The server verifies the ID token with jose and the Firebase public keys for project `evalagentproject`. Password accounts use PostgreSQL and bcrypt. Existing password users confirm their EvalAgent password once to link Google to the same account. Set `NEXT_PUBLIC_FIREBASE_API_KEY` before building and add the deployment host under Firebase **Authentication → Settings → Authorized domains**.
