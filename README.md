# QA Agent Specialist

Plataforma de QA inteligente com checklists, chat AI e análise de qualidade para times de desenvolvimento.

## Stack

- **Next.js 16** (App Router, Turbopack)
- **NextAuth v5** (Google OAuth + JWT)
- **Prisma 6** + **MongoDB Atlas**
- **Tailwind CSS v4**
- **Zustand** (estado client-side)
- **Vitest** (unit/integration) + **Cypress** (E2E/CT)

---

## Setup local

### 1. Instalar dependências

```bash
npm install
```

### 2. Configurar variáveis de ambiente

```bash
cp .env.example .env.local
```

Edite `.env.local` conforme necessário (veja abaixo).

### 3. Rodar em modo desenvolvimento

```bash
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000).

---

## Variáveis de ambiente

### Rodar localmente SEM Google OAuth e SEM MongoDB

Basta definir `DEV_USER_EMAIL` — a aplicação cria uma sessão mock automaticamente e usa dados fixture no lugar do banco:

```env
DEV_USER_EMAIL="dev@qa-agent.local"
DEV_USER_NAME="Dev User"
NEXTAUTH_SECRET="qualquer-string-longa-aqui"
NEXTAUTH_URL="http://localhost:3000"
```

Isso é suficiente para explorar todas as telas (dashboard, checklists, etc.) sem precisar configurar Atlas ou OAuth.

### Rodar com banco de dados real (MongoDB Atlas)

Adicione também:

```env
DATABASE_URL="mongodb+srv://<user>:<password>@<cluster>.mongodb.net/<dbname>?retryWrites=true&w=majority"
```

Para popular o banco com dados iniciais:

```bash
npm run db:push    # sincroniza o schema
npm run db:seed    # insere templates de checklist
```

### Login com Google OAuth (opcional em dev)

```env
GOOGLE_CLIENT_ID="..."
GOOGLE_CLIENT_SECRET="..."
```

Crie credenciais em [Google Cloud Console](https://console.cloud.google.com/) → APIs & Services → Credentials.
URI de redirecionamento: `http://localhost:3000/api/auth/callback/google`

### Funcionalidades futuras (deixe vazio por enquanto)

| Variável                                | Quando usar                          |
| --------------------------------------- | ------------------------------------ |
| `GOOGLE_APPLICATION_CREDENTIALS_BASE64` | Phase 4 — IA / Vertex AI             |
| `VERTEX_AI_MODEL`                       | Phase 4 — modelo Gemini              |
| `VERTEX_AI_LOCATION`                    | Phase 4 — região GCP                 |
| `ENCRYPTION_KEY`                        | Phase 4 — criptografia de chaves LLM |
| `STRIPE_SECRET_KEY`                     | Phase 5 — planos pagos               |
| `STRIPE_WEBHOOK_SECRET`                 | Phase 5 — webhooks Stripe            |

---

## Scripts disponíveis

| Comando                 | Descrição                               |
| ----------------------- | --------------------------------------- |
| `npm run dev`           | Servidor de desenvolvimento (Turbopack) |
| `npm run build`         | Build de produção                       |
| `npm run test`          | Testes unitários (Vitest)               |
| `npm run test:coverage` | Cobertura de testes                     |
| `npm run db:generate`   | Regenera o Prisma Client                |
| `npm run db:push`       | Sincroniza schema com o banco           |
| `npm run db:seed`       | Popula o banco com dados iniciais       |
| `npm run cypress:open`  | Cypress interativo (E2E + CT)           |
| `npm run lint`          | ESLint                                  |
| `npm run typecheck`     | TypeScript sem emitir                   |

---

## Estrutura do projeto

```
src/
  app/
    (app)/          # Layout autenticado
      dashboard/
      checklists/
    api/            # Route handlers
  components/       # Componentes reutilizáveis
  lib/              # Auth, Prisma, utilitários
  stores/           # Zustand stores
  types/            # Tipos globais
prisma/
  schema.prisma     # Schema MongoDB
  seed.ts           # Dados iniciais
cypress/
  e2e/              # Testes E2E (Gherkin + Cypress)
  component/        # Testes de componente
```
