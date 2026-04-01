# Project Requirements

## 1. Functional Requirements

### 1.1. Authentication

- Users must be able to log in using their Google account (Google SSO). This is the primary authentication method.
- After signing up via Google SSO, users may optionally set a password on their profile to enable direct credential-based login (linked account). This unlocks the email/password update fields in Section 1.4.
- Only authenticated users can access the AI Agent and the Checklist modules.
- The system must maintain user sessions securely.

### 1.2. QA Specialist Agent

- A chat interface where users can ask QA-related questions.
- The agent must respond based _only_ on the provided custom knowledge base (PDFs/Books).
- The chat interface should support Markdown rendering (bold, code blocks, lists).
- Users should be able to view their past conversation history.

### 1.3. Checklist Templates

- A dashboard displaying available QA Checklist templates.
- Users can select a template and view its items.
- Users can interact with a checklist locally (check/uncheck items, view progress bar) within a session. **In-scope for v1.**
- (Future / v2) Users can persist a checklist instance to their profile to track progress across sessions.

### 1.4. User Profile Management

- A profile page where users can update personal data (name, avatar).
- Users can update their email and password (for non-SSO or linked accounts).
- Users can input their own LLM API Key to bypass usage limits.
- Users can view and manage their Premium Subscription status.
- Users can change the application language.

## 2. Non-Functional Requirements

### 2.1. Performance & Hosting

- The application must be deployed on **Vercel**.
- The UI must be responsive (mobile, tablet, desktop).
- Serverless API responses (especially the AI chat stream) should utilize Vercel's Edge functions or streaming responses to prevent timeout limits.

### 2.2. Security

- AI Prompts and API keys for Google Vertex AI must be handled server-side.
- User-provided LLM API keys must be securely encrypted before storage.
- Ensure proper IAM permissions for the Google Cloud Service Account (restrict to Vertex AI usage only).
- User data must be isolated; one user cannot see another user's chat history or private checklists.

### 2.3. Maintainability

- The knowledge base must be updateable via an ingestion pipeline (add new PDFs/books and re-run the embedding process without rewriting application code).
- **Unit test coverage ≥ 80%** (statements, branches, functions, lines) — enforced by Vitest thresholds; CI fails if not met.
- **Component test coverage ≥ 80%** — enforced by `@cypress/code-coverage`; CI fails if not met.
- Coverage reports are published as PR comments on every Pull Request.

### 2.4. Internationalization (i18n)

- The project must be fully oriented towards i18n from the ground up.
- Support for multiple languages (e.g., Portuguese, English) across all UI components, notifications, and menus.

### 2.5. Plans, Rate Limiting & Quotas

#### Plans

The application operates on a **freemium model** with two tiers:

| Feature                                 | Free           | Premium      |
| --------------------------------------- | -------------- | ------------ |
| Google SSO login                        | ✅             | ✅           |
| AI Chat (limited)                       | ✅ 20 msgs/day | ✅ Unlimited |
| View checklist templates                | ✅             | ✅           |
| Interact with checklists locally        | ✅             | ✅           |
| Chat history (retention)                | 7 days         | Unlimited    |
| Use own LLM API Key                     | ✅             | ✅           |
| Save checklist progress to profile (v2) | ❌             | ✅           |
| Export checklist as PDF (v2)            | ❌             | ✅           |

#### Backend Plan Control

- Every user has a `plan` field (`FREE` or `PREMIUM`) stored in the database.
- All feature gates are enforced **server-side** via a `PlanGuard` utility that receives the user's plan and the feature requested. The frontend never makes gate decisions — it only reflects what the backend permits.
- The `PlanGuard` is the single source of truth. Adding or changing what each plan can access only requires updating this utility, not scattered conditionals across routes.
- Gated API routes return `403 Forbidden` with a structured error body: `{ "code": "PLAN_LIMIT", "requiredPlan": "PREMIUM" }` so the frontend can render a consistent upgrade prompt.
- Users who provide their own LLM API Key bypass the AI message quota regardless of plan, but still respect other plan restrictions.
- The API returns `429 Too Many Requests` when a free-tier user exceeds the daily message quota.
