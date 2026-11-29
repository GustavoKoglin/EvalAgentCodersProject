# Criação de conta

## Contexto e escopo

Uma pessoa cria uma conta na plataforma de avaliação de produtos. A entrega abrange página responsiva, API e persistência. Login, confirmação por e-mail, publicação de avaliações e resumo por IA ficam para as próximas specs.

## Tecnologias

Next.js App Router, React, React Hook Form, Zod, shadcn/ui, Tailwind CSS, TanStack Query, tRPC, Bun, PostgreSQL e bcrypt.

## Requisitos funcionais

- Em `/auth/sign-up`, solicitar nome, sobrenome, e-mail, senha e confirmação.
- Validar os cinco campos no cliente e no servidor. Remover espaços externos de nomes e e-mail, normalizar o e-mail para minúsculas e preservar a senha como digitada.
- Aceitar nomes entre 1 e 100 caracteres e senha com pelo menos 8 caracteres e até 72 bytes, o limite do bcrypt.
- Enviar JSON para `POST /api/v1/sign-up`. A API gera um Nano ID, calcula o hash bcrypt e insere uma conta ativa com datas de criação e atualização.
- Responder com 201 e o ID após persistir. Responder com 400 em caso de dados inválidos ou duplicidade e 503 quando o serviço estiver indisponível.

## Requisitos não funcionais

Usar HTTPS em produção, TLS verificado para o Supabase e credenciais restritas ao servidor. Exibir erros junto aos campos, permitir navegação por teclado e indicar envio em andamento. Garantir unicidade de e-mail no PostgreSQL inclusive sob concorrência.

## Critérios de aceitação

- [x] O formulário orienta o preenchimento e bloqueia senhas divergentes.
- [x] Um cadastro válido leva a `/auth/sign-up/success` e grava uma única linha.
- [x] O envio duplicado mostra um alerta no formulário.
- [x] Duas requisições concorrentes para o mesmo e-mail recebem 201 e 400.
- [x] O servidor rejeita JSON malformado e dados inválidos enviados diretamente à API.

## Resultado

O fluxo foi exercitado com Chromium e PostgreSQL local. O roteiro para reproduzir o cadastro está no README.
