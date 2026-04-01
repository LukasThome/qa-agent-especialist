# Implementation Plan — QA Agent Specialist

## Visão Geral

O projeto é dividido em **6 fases** sequenciais. Cada fase tem entregáveis claros, critérios de conclusão e os arquivos/funcionalidades que serão produzidos. Nenhuma fase deve ser iniciada sem a anterior estar concluída e com a pipeline de CI passando.

```
Fase 1 → Fundação & Infraestrutura
Fase 2 → Autenticação & Layout Base
Fase 3 → Módulo de Checklists
Fase 4 → Agente de IA (RAG + Chat)
Fase 5 → Perfil, Planos & Subscription
Fase 6 → Qualidade, Segurança & Go-Live
```

---

## Fase 1 — Fundação & Infraestrutura

**Objetivo**: projeto configurado, banco provisionado, pipeline de CI rodando, design system implementado.

### 1.1. Setup do Repositório

- [ ] Criar repositório no GitHub com branches `main` e `develop`
- [ ] Configurar Branch Protection Rules em ambas (ver `GIT_WORKFLOW.md` §1.1)
- [ ] Criar projeto Next.js 14 com App Router e TypeScript
  ```bash
  npx create-next-app@latest qa-agent-especialist \
    --typescript --tailwind --eslint --app --src-dir
  ```
- [ ] Configurar `tailwind.config.ts` com todos os tokens do Design System (`DESIGN_SYSTEM.md` §6)
- [ ] Instalar e configurar fontes via `next/font`: Inter + JetBrains Mono
- [ ] Configurar `src/app/globals.css` com grid pattern de fundo e variáveis CSS
- [ ] Configurar `eslint` + `prettier` + `tsconfig` com paths absolutos (`@/`)
- [ ] Configurar Husky + lint-staged para pre-commit hooks

**Entregáveis**: repositório com Next.js rodando em `localhost:3000`, design tokens configurados, hooks ativos.

---

### 1.2. MongoDB Atlas

- [ ] Provisionar cluster M0 no Atlas (AWS `us-east-1`) — ver `DEPLOYMENT.md` §2
- [ ] Criar databases: `qa-agent-dev`, `qa-agent-staging`, `qa-agent-test`, `qa-agent-prod`
- [ ] Criar usuário com permissão `readWrite` restrita
- [ ] Configurar Network Access
- [ ] Instalar Prisma com provider MongoDB
  ```bash
  npm install prisma @prisma/client
  npx prisma init
  ```
- [ ] Escrever `prisma/schema.prisma` com os models: `User`, `Template`, `TemplateItem` (embedded), `ChatMessage`, `UsageCounter`, `UserChecklist` (stub v2)
- [ ] Rodar `npx prisma db push` e `npx prisma generate`
- [ ] Criar `prisma/seed.ts` com os primeiros templates de checklist
- [ ] Configurar `.env.local` com `DATABASE_URL` de dev

**Entregáveis**: schema no Atlas, Prisma Client gerado, seed funcional.

---

### 1.3. Pipeline de CI (GitHub Actions)

- [ ] Criar `.github/workflows/ci.yml` com os jobs:
  - `lint-typecheck`: ESLint + `tsc --noEmit`
  - `unit-tests`: `vitest --coverage` com threshold 80%
  - `component-tests`: Cypress CT + `@cypress/code-coverage`
  - `sonarcloud`: scan com Quality Gate bloqueante
  - `trivy`: scan de vulnerabilidades (bloqueia em CRITICAL/HIGH)
- [ ] Configurar secrets no GitHub: `DATABASE_URL` (test), `SONAR_TOKEN`, `GOOGLE_APPLICATION_CREDENTIALS_BASE64`
- [ ] Criar `sonar-project.properties` na raiz
- [ ] Instalar e configurar Vitest + `@vitest/coverage-v8`
  ```bash
  npm install -D vitest @vitest/coverage-v8
  ```
- [ ] Criar `vitest.config.ts` com thresholds de coverage
- [ ] Instalar Cypress + plugins
  ```bash
  npm install -D cypress @cypress/code-coverage cypress-cucumber-preprocessor cypress-axe
  ```
- [ ] Criar `cypress.config.ts`

**Critério de conclusão**: abrir um PR dummy para `develop` e ver todos os jobs passando (verdes) no GitHub Actions.

---

### 1.4. Vercel

- [ ] Conectar repositório ao Vercel
- [ ] Configurar variáveis de ambiente (Production + Preview) — ver `DEPLOYMENT.md` §3.2
- [ ] Validar que preview deploy é gerado ao abrir PR

**Entregáveis**: deploy automático funcionando para PRs e para `main`.

---

## Fase 2 — Autenticação & Layout Base

**Branch**: `feature/auth-and-layout`

**Objetivo**: usuário consegue fazer login com Google, é redirecionado ao dashboard, e todas as rotas protegidas funcionam.

### 2.1. NextAuth.js — Google SSO

- [ ] Instalar NextAuth.js
  ```bash
  npm install next-auth @auth/prisma-adapter
  ```
- [ ] Criar `src/app/api/auth/[...nextauth]/route.ts` com Google Provider
- [ ] Configurar `PrismaAdapter` para salvar sessão e usuário no MongoDB
- [ ] Adicionar campos `plan: FREE | PREMIUM` e `llmApiKeyEncrypted` ao model `User`
- [ ] Criar middleware `src/middleware.ts` para proteger rotas (`/chat`, `/checklists`, `/perfil`, `/dashboard`)
- [ ] Escrever testes unitários para helpers de sessão (`src/lib/auth.ts`)

### 2.2. Layout Base com Sidebar

- [ ] Criar `src/app/(app)/layout.tsx` — layout autenticado com sidebar
- [ ] Implementar componente `<Sidebar />` com navegação, badge de plano e avatar
- [ ] Implementar `<BottomNav />` para mobile (< 768px)
- [ ] Implementar lógica de collapse em tablet
- [ ] Criar `src/app/(auth)/layout.tsx` — layout de autenticação (login, sem sidebar)

### 2.3. Páginas de Auth

- [ ] Criar `/login` com card glassmorphism, botão Google e opção e-mail/senha
- [ ] Criar `/api/auth/error` para tratar negação de permissão no Google OAuth

### 2.4. PlanGuard

- [ ] Implementar `src/lib/plan-guard.ts` com `canAccess`, `assertAccess` e `PlanLimitError` — ver `ARCHITECTURE.md`
- [ ] Escrever testes unitários para `PlanGuard` (cobertura de todos os branches)

### 2.5. Feature Files & Testes E2E

- [ ] Mover `docs/features/01_auth.feature` → `cypress/e2e/features/01_auth.feature`
- [ ] Implementar step definitions em `cypress/support/step_definitions/auth.ts`
- [ ] Implementar testes de API: `401` em rota não autenticada, `403` de isolamento de usuário

**Critério de conclusão**: todos os cenários do `01_auth.feature` passando. CI verde.

---

## Fase 3 — Módulo de Checklists

**Branch**: `feature/checklists-module`

**Objetivo**: usuário consegue visualizar, filtrar e interagir com templates de checklist.

### 3.1. API Routes

- [ ] `GET /api/checklists` — retorna todos os templates (com filtro opcional `?category=`)
- [ ] `GET /api/checklists/[id]` — retorna template com items embutidos
- [ ] Implementar cache Next.js na rota (`revalidate`) para templates estáticos
- [ ] Escrever testes unitários para a lógica de filtro e transformação de dados
- [ ] Escrever testes de API (Cypress `cy.request`) para os endpoints

### 3.2. Componentes UI

- [ ] `<ChecklistCard />` — card com categoria colorida, título, contagem de itens, progress bar opcional
- [ ] `<CategoryFilter />` — pills de filtro com estado ativo
- [ ] `<ChecklistViewer />` — lista de items com checkboxes interativos
- [ ] `<ProgressBar />` — barra de progresso animada com percentual
- [ ] Escrever testes de componente (Cypress CT) para cada componente acima

### 3.3. Páginas

- [ ] `/checklists` — grid de cards com filtro por categoria + estado vazio
- [ ] `/checklists/[id]` — detalhe do template com interação local (estado em memória via Zustand)

### 3.4. Feature Files & Testes E2E

- [ ] Mover `docs/features/03_checklists.feature` → `cypress/e2e/features/`
- [ ] Implementar step definitions: listagem, filtro, estado vazio, interação com checkbox, progress bar

### 3.5. Acessibilidade

- [ ] Adicionar `cy.checkA11y()` nas páginas `/checklists` e `/checklists/[id]`

**Critério de conclusão**: todos os cenários do `03_checklists.feature` passando. Coverage ≥ 80%. CI verde.

---

## Fase 4 — Agente de IA (RAG + Chat)

**Branch**: `feature/ai-agent-chat`

**Objetivo**: usuário autenticado conversa com o agente, que responde com base nos PDFs ingeridos, com streaming e histórico persistido.

### 4.1. Infraestrutura de IA

#### Atlas Vector Search

- [ ] Criar collection `knowledgeChunks` no Atlas
- [ ] Criar índice vetorial `knowledge_vector_index` (ver `DEPLOYMENT.md` §4.3)

#### Script de Ingestão

- [ ] Instalar dependências de ingestão
  ```bash
  npm install pdf-parse @google-cloud/aiplatform langchain
  ```
- [ ] Criar `scripts/ingest-knowledge-base.ts`:
  1. Lê PDFs de `scripts/knowledge-base/pdfs/`
  2. Chunking: ~800 tokens com overlap de 100
  3. Gera embeddings via Vertex AI `text-multilingual-embedding-002`
  4. Faz upsert na collection `knowledgeChunks` do Atlas
- [ ] Rodar o script com os PDFs/livros de QA disponíveis
- [ ] Escrever testes unitários para as funções de chunking e formatação

### 4.2. API de Chat

- [ ] Instalar Vercel AI SDK e Vertex AI SDK
  ```bash
  npm install ai @google-cloud/vertexai
  ```
- [ ] Criar `src/app/api/chat/route.ts` (Edge Runtime):
  1. Validar sessão (`assertAccess(plan, 'AI_CHAT')`)
  2. Verificar quota diária via `UsageCounter`
  3. Gerar embedding da pergunta do usuário
  4. Consultar `knowledgeChunks` via Atlas Vector Search (top-5)
  5. Montar prompt com contexto + histórico das últimas 6 mensagens
  6. Chamar Gemini via Vertex AI (`gemini-1.5-flash`)
  7. Retornar `StreamingTextResponse`
  8. Persistir mensagem + resposta em `ChatMessage`
- [ ] Criar `src/app/api/chat/history/route.ts`:
  - `GET` — retorna histórico do usuário autenticado (isolamento garantido)
- [ ] Escrever testes unitários para: montagem de prompt RAG, lógica de quota, isolamento de histórico
- [ ] Escrever testes de API: `429` ao exceder quota, `403` de isolamento entre usuários

### 4.3. Componentes UI

- [ ] `<ChatBubble />` — bubble para mensagem de usuário e de agente (com markdown)
- [ ] `<ChatInput />` — textarea auto-resize, atalho Shift+Enter, botão de envio com loading
- [ ] `<ChatHistory />` — painel lateral colapsável com lista de conversas anteriores
- [ ] `<StreamingCursor />` — cursor piscante `▋` durante streaming
- [ ] `<QuotaWarning />` — banner de aviso quando FREE user está em 80% do limite diário
- [ ] Configurar `react-markdown` + `rehype-highlight` para syntax highlighting nas respostas
- [ ] Escrever testes de componente para cada componente acima

### 4.4. Zustand Store

- [ ] Criar `src/stores/chat-store.ts` com estado: mensagens, loading, streaming, histórico selecionado

### 4.5. Página `/chat`

- [ ] Layout de 3 colunas: sidebar | área de chat | histórico
- [ ] Implementar scroll automático para última mensagem
- [ ] Implementar carregamento do histórico ao selecionar conversa anterior

### 4.6. Feature Files & Testes E2E

- [ ] Mover `docs/features/02_ai_agent_chat.feature` → `cypress/e2e/features/`
- [ ] Implementar step definitions: envio de pergunta, streaming, resposta Markdown, out-of-scope, histórico, quota, serviço indisponível

### 4.7. Acessibilidade

- [ ] `cy.checkA11y()` na página `/chat`

**Critério de conclusão**: todos os cenários do `02_ai_agent_chat.feature` passando (exceto o manual). Coverage ≥ 80%. CI verde.

---

## Fase 5 — Perfil, Planos & Subscription

**Branch**: `feature/profile-and-plans`

**Objetivo**: usuário gerencia seu perfil, configura API Key, muda idioma e faz upgrade para Premium via Stripe.

### 5.1. i18n

- [ ] Instalar `next-intl`
  ```bash
  npm install next-intl
  ```
- [ ] Criar arquivos de tradução `messages/pt.json` e `messages/en.json`
- [ ] Configurar middleware de i18n para detecção automática + persistência na preferência do usuário
- [ ] Traduzir todos os textos de UI, notificações e mensagens de erro
- [ ] Escrever testes unitários para funções de formatação localizada

### 5.2. API Routes de Perfil

- [ ] `PATCH /api/profile` — atualiza nome, avatar (upload para Vercel Blob ou Cloudinary)
- [ ] `PATCH /api/profile/credentials` — atualiza e-mail/senha (contas vinculadas)
- [ ] `PUT /api/profile/api-key` — salva LLM API Key criptografada (`ENCRYPTION_KEY` via AES-256)
- [ ] `GET /api/profile/api-key` — retorna chave mascarada (nunca em plaintext)
- [ ] Escrever testes unitários para a função de criptografia/descriptografia da API Key
- [ ] Escrever teste de API: chave não retorna em plaintext em nenhum endpoint

### 5.3. Stripe — Subscription

- [ ] Criar conta Stripe e configurar produto "QA Agent Premium"
- [ ] Instalar Stripe SDK
  ```bash
  npm install stripe @stripe/stripe-js
  ```
- [ ] Criar `src/app/api/stripe/checkout/route.ts` — gera sessão de checkout
- [ ] Criar `src/app/api/stripe/webhook/route.ts` — processa eventos:
  - `checkout.session.completed` → atualiza `user.plan = PREMIUM`
  - `customer.subscription.deleted` → reverte `user.plan = FREE`
- [ ] Adicionar `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` às variáveis de ambiente
- [ ] Escrever testes unitários para os handlers de webhook

### 5.4. Componentes UI

- [ ] `<ProfileTabs />` — tabs: Dados Pessoais | Segurança | Assinatura
- [ ] `<AvatarUpload />` — upload com preview
- [ ] `<ApiKeyField />` — input mascarado com toggle de visibilidade
- [ ] `<LanguageSelector />` — dropdown de idioma
- [ ] `<SubscriptionCard />` — exibe plano atual, botão de upgrade ou gerenciamento
- [ ] `<PlanBadge />` — badge FREE / PREMIUM com estilos distintos
- [ ] Escrever testes de componente para cada componente acima

### 5.5. Página `/perfil`

- [ ] Implementar as 3 tabs com os componentes acima
- [ ] Integrar Sonner para toasts de sucesso/erro em cada ação

### 5.6. Feature Files & Testes E2E

- [ ] Mover `docs/features/04_profile.feature` → `cypress/e2e/features/`
- [ ] Implementar step definitions: atualização de dados, API Key válida/inválida, troca de idioma, plano

### 5.7. Acessibilidade

- [ ] `cy.checkA11y()` na página `/perfil`

**Critério de conclusão**: todos os cenários do `04_profile.feature` passando. Coverage ≥ 80%. CI verde.

---

## Fase 6 — Qualidade, Segurança & Go-Live

**Branch**: `chore/go-live-hardening`

**Objetivo**: aplicação segura, testada, monitorada e deployada em produção com domínio customizado.

### 6.1. Hardening de Segurança

- [ ] Auditar todos os endpoints: garantir que `assertAccess` ou verificação de sessão está em cada rota
- [ ] Revisar que nenhuma variável de ambiente sensível é exposta ao cliente (prefixo `NEXT_PUBLIC_` apenas para valores públicos)
- [ ] Configurar `Content-Security-Policy` headers no `next.config.ts`
- [ ] Validar que o scan Trivy não aponta nenhuma vulnerabilidade CRITICAL ou HIGH
- [ ] Revisar permissões da Service Account do GCP (apenas `roles/aiplatform.user`)

### 6.2. Dashboard `/dashboard`

- [ ] Implementar página de dashboard com stat cards: mensagens hoje, checklists abertos, plano
- [ ] Implementar lista de conversas recentes
- [ ] Implementar checklists em progresso (estado local do Zustand)
- [ ] Escrever testes de componente para os stat cards

### 6.3. Cobertura Final

- [ ] Rodar `vitest --coverage` e garantir ≥ 80% em todos os thresholds
- [ ] Rodar Cypress CT coverage e garantir ≥ 80%
- [ ] Verificar Quality Gate do SonarCloud: 0 bugs críticos, 0 vulnerabilidades, coverage OK
- [ ] Rodar suite completa de E2E contra o Preview (staging) da Vercel

### 6.4. Performance

- [ ] Rodar Lighthouse no Preview URL e garantir score ≥ 90 em Performance e Acessibilidade
- [ ] Verificar que imagens usam `next/image`
- [ ] Verificar que fontes não causam FOUT (`next/font` configurado na Fase 1)
- [ ] Verificar que a rota `/api/chat` usa Edge Runtime e não excede o timeout

### 6.5. Provisionamento de Produção

- [ ] Rodar `prisma db push` no database `qa-agent-prod`
- [ ] Rodar `prisma db seed` com os templates de checklist
- [ ] Criar índice vetorial `knowledge_vector_index` no database de produção
- [ ] Rodar script de ingestão de PDFs apontando para produção
- [ ] Configurar todas as variáveis de ambiente de produção na Vercel
- [ ] Configurar domínio customizado no Vercel + DNS

### 6.6. Go-Live

- [ ] Executar checklist de deploy de produção (`DEPLOYMENT.md` §6)
- [ ] Abrir PR `develop` → `main` com todos os jobs de CI verdes
- [ ] Merge aprovado com pelo menos 1 review
- [ ] Criar tag `v1.0.0` após o merge
- [ ] Validar smoke tests contra URL de produção
- [ ] Monitorar logs da Vercel nas primeiras 24h

---

## Resumo de Dependências por Fase

```
Fase 1 (Fundação)
    ↓
Fase 2 (Auth + Layout)      ← depende de: MongoDB, CI, Vercel
    ↓
Fase 3 (Checklists)         ← depende de: Auth (sessão protegida)
    ↓
Fase 4 (Agente IA)          ← depende de: Auth, Atlas Vector Search, GCP provisionado
    ↓
Fase 5 (Perfil + Planos)    ← depende de: Auth, PlanGuard (Fase 2), Stripe configurado
    ↓
Fase 6 (Go-Live)            ← depende de: todas as fases anteriores
```

---

## Stack de Dependências por Fase

| Fase | Pacotes principais                                                                                |
| ---- | ------------------------------------------------------------------------------------------------- |
| 1    | `next`, `typescript`, `tailwindcss`, `prisma`, `vitest`, `cypress`, `husky`                       |
| 2    | `next-auth`, `@auth/prisma-adapter`, `framer-motion`, `zustand`, `lucide-react`                   |
| 3    | `sonner`                                                                                          |
| 4    | `ai` (Vercel AI SDK), `@google-cloud/vertexai`, `pdf-parse`, `react-markdown`, `rehype-highlight` |
| 5    | `next-intl`, `stripe`, `@stripe/stripe-js`                                                        |
| 6    | — (hardening e configuração, sem novos pacotes)                                                   |

---

## Critério Global de Conclusão de Cada Fase

Antes de mergear uma fase na `develop`, todas as condições abaixo devem ser verdadeiras:

- [ ] Feature files da fase implementados e passando (Cypress E2E)
- [ ] Testes unitários cobrindo ≥ 80% do código novo (Vitest)
- [ ] Testes de componente cobrindo ≥ 80% dos componentes novos (Cypress CT)
- [ ] SonarCloud Quality Gate: verde
- [ ] Trivy: 0 vulnerabilidades CRITICAL ou HIGH
- [ ] ESLint + TypeScript: 0 erros
- [ ] PR aprovado com pelo menos 1 review
