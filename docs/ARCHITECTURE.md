# System Architecture

## Tech Stack Recommendations

Given the requirement to deploy on Vercel and build a modern web application, the following stack is recommended:

- **Framework**: [Next.js](https://nextjs.org/) (App Router). It is natively optimized for Vercel, supports Server-Side Rendering (SSR), API routes, and static generation.
- **Language**: TypeScript for type safety and maintainability.
- **Styling**: Tailwind CSS for rapid UI development.
- **Authentication**: [NextAuth.js (Auth.js)](https://next-auth.js.org/) configured with Google Provider for SSO.
- **Database**: **MongoDB** (hospedado no [MongoDB Atlas](https://www.mongodb.com/atlas)) com **Prisma ORM** usando o provider `mongodb` (mantém type-safety e geração de tipos, sem necessidade de migrations explícitas — o schema é aplicado via `prisma db push`).
- **State Management**: **Zustand** (lightweight, minimal boilerplate, works well with Next.js App Router).
- **AI Integration**: Google Cloud Vertex AI SDK for Node.js + **Vercel AI SDK** for streaming responses.

## High-Level Architecture

1. **Frontend (Client)**:
   - Renders the Chat UI and the Checklist Dashboard.
   - Manages client state with Zustand.
2. **Backend (Next.js API Routes / Server Actions)**:
   - Handles Google SSO callbacks via NextAuth.js.
   - Serves Checklist templates from the database.
   - Acts as a proxy/middleware between the client and Vertex AI (to hide API keys).
   - Streams AI responses using the **Vercel AI SDK** (`StreamingTextResponse` / `ReadableStream`), avoiding Vercel's 10-second timeout on serverless functions by leveraging Edge Runtime or Streaming.
3. **AI Layer**:
   - **MongoDB Atlas Vector Search**: Armazena e consulta os embeddings dos PDFs/livros (mesmo cluster do banco de dados — sem custo adicional).
   - **Vertex AI Gemini API** (Google Cloud): LLM responsável pela geração de respostas no chat do agente. Modelo padrão: `gemini-1.5-flash` (econômico). Contas Premium podem usar `gemini-1.5-pro` (maior qualidade).
4. **Database (MongoDB Atlas)**:
   - **Collection `users`**: perfil, `plan: FREE | PREMIUM`, `llmApiKeyEncrypted`, preferências de idioma.
   - **Collection `chatMessages`**: histórico de mensagens por usuário, com `createdAt` para pruning por retenção.
   - **Collection `templates`**: templates de checklist com items embutidos como array (document embedding — sem join necessário).
   - **Collection `usageCounters`**: contadores diários de mensagens de IA por usuário para controle de quota.
   - **Collection `userChecklists`** (v2): progresso do usuário em um template específico.

## Deployment Strategy (Vercel)

- Connect the GitHub repository directly to Vercel.
- Configure Environment Variables in the Vercel dashboard:
  - `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` (for NextAuth).
  - `NEXTAUTH_SECRET`, `NEXTAUTH_URL`.
  - `DATABASE_URL`: connection string do MongoDB Atlas (ex: `mongodb+srv://user:pass@cluster.mongodb.net/qa-agent`).
  - `GOOGLE_APPLICATION_CREDENTIALS_BASE64`: The Service Account JSON file encoded as a Base64 string. At runtime, the app decodes it and passes the parsed object to the Vertex AI SDK (do not store the raw JSON directly in an env var, as special characters may cause parsing errors).
  - `ENCRYPTION_KEY`: Secret key used to encrypt user-provided LLM API keys before storage.

## Plan Guard — Backend Feature Gating

All plan-based restrictions are enforced through a single `PlanGuard` utility located at `src/lib/plan-guard.ts`. This is the **only place** in the codebase where feature entitlements are defined.

```typescript
// src/lib/plan-guard.ts

export type Plan = "FREE" | "PREMIUM"

export type Feature =
  | "AI_CHAT"
  | "UNLIMITED_CHAT_HISTORY"
  | "SAVE_CHECKLIST_PROGRESS"
  | "EXPORT_CHECKLIST_PDF"

const PLAN_FEATURES: Record<Feature, Plan[]> = {
  AI_CHAT: ["FREE", "PREMIUM"], // quota-limited for FREE
  UNLIMITED_CHAT_HISTORY: ["PREMIUM"],
  SAVE_CHECKLIST_PROGRESS: ["PREMIUM"],
  EXPORT_CHECKLIST_PDF: ["PREMIUM"],
}

export function canAccess(userPlan: Plan, feature: Feature): boolean {
  return PLAN_FEATURES[feature].includes(userPlan)
}

export function assertAccess(userPlan: Plan, feature: Feature): void {
  if (!canAccess(userPlan, feature)) {
    throw new PlanLimitError(feature)
  }
}

export class PlanLimitError extends Error {
  code = "PLAN_LIMIT"
  requiredPlan: Plan = "PREMIUM"
  constructor(feature: Feature) {
    super(`Feature "${feature}" requires a PREMIUM plan.`)
  }
}
```

**How to use in an API route:**

```typescript
// Example: src/app/api/chat/route.ts
import { assertAccess } from "@/lib/plan-guard"

export async function POST(req: Request) {
  const session = await getServerSession()
  assertAccess(session.user.plan, "AI_CHAT")
  // ... continue with the chat logic
}
```

**To add a new gated feature:** add it to the `Feature` union type and define which plans have access in `PLAN_FEATURES`. No other files need changing.

## Quality & Security Gates

| Ferramenta       | Papel                                                                                               | Quando roda     |
| ---------------- | --------------------------------------------------------------------------------------------------- | --------------- |
| **SonarCloud**   | Análise estática de qualidade de código: bugs, code smells, vulnerabilidades, coverage gate (≥ 80%) | Todo PR         |
| **Trivy**        | Scan de vulnerabilidades em dependências npm e sistema de arquivos; bloqueia em CRITICAL/HIGH       | Todo PR         |
| **ESLint**       | Lint de código TypeScript/React                                                                     | Pre-commit + PR |
| **tsc --noEmit** | Type-check sem build                                                                                | Pre-commit + PR |

## Caching Strategy

- AI chat responses are **not cached** (each query is unique and context-dependent).
- Checklist templates are relatively static and can be cached at the Next.js route level (`revalidate` tag) or via in-memory cache to reduce DB reads.
