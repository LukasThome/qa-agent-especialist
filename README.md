# QA Agent Specialist

[![CI](https://github.com/LukasThome/qa-agent-especialist/actions/workflows/ci.yml/badge.svg?branch=develop)](https://github.com/LukasThome/qa-agent-especialist/actions/workflows/ci.yml)

A QA workspace for development teams: reusable testing checklists (frontend, backend, security), checklist runs with pass/fail tracking, and custom templates. An AI agent for test analysis is planned.

The product is the excuse; **the point of this repository is the quality engineering around it.** It shows how I set up testing on a modern full-stack app from day one: BDD specs written before the code, a layered test pyramid, coverage gates, and a CI pipeline that blocks merges.

> Author: **Lucas Thome**, QA Engineer (ISTQB CTFL). I set up this kind of pipeline for client projects. See my [GitHub profile](https://github.com/LukasThome) for contact.

---

## Test strategy at a glance

| Layer           | Tool                               | What it covers                                                       | Numbers                                      | Runs in CI                  |
| --------------- | ---------------------------------- | -------------------------------------------------------------------- | -------------------------------------------- | --------------------------- |
| Unit            | Vitest + Testing Library           | Business logic, mappers, plan guard, Zustand store, React components | **156 tests**, 98% statements / 92% branches | ✅ gate: 80% on all metrics |
| Component       | Cypress Component Testing          | Isolated React components (props, state, rendering branches)         | **40 tests**                                 | ✅ with code coverage       |
| E2E (BDD)       | Cypress + Cucumber (Gherkin)       | User flows: login redirect, OAuth, checklist browsing and filtering  | **13 scenarios** in 2 features               | Local (needs a running app) |
| API             | Cypress `cy.request`               | Route protection (unauthenticated access) and session payloads       | **8 checks**                                 | Local (needs a running app) |
| Static analysis | ESLint, `tsc --noEmit`, SonarCloud | Lint, types, code smells, duplication, merged coverage               | Quality gate                                 | ✅                          |
| Security        | Trivy (filesystem scan)            | CRITICAL / HIGH vulnerabilities in dependencies                      | Fails on findings                            | ✅                          |

Coverage numbers were measured with `npm run test:coverage` on the `develop` branch.

### How the pieces fit

```
 Gherkin spec (.feature)  ──►  step definitions (TypeScript)  ──►  implementation
        │                                                              │
        └──────── written first: the spec is the acceptance criteria ──┘

 git commit ──► husky + lint-staged (ESLint, Prettier)
 pull request ──► lint & typecheck ─┐
                  unit tests (≥80%) ─┼──► SonarCloud (merged LCOV) ──► merge allowed
                  component tests ───┘
                  Trivy security scan
```

## What to look at

- **BDD specs:** [`cypress/e2e/features/`](cypress/e2e/features/), with step definitions in [`cypress/support/step_definitions/`](cypress/support/step_definitions/). OAuth is mocked with `cy.intercept`, so the flows run without a real Google account.
- **API tests:** [`cypress/e2e/api/auth-api.cy.ts`](cypress/e2e/api/auth-api.cy.ts). They cover protected routes and session payloads. Cross-user isolation tests for the data routes are next on the list.
- **Component tests:** [`cypress/component/`](cypress/component/).
- **Unit tests:** `src/**/__tests__/`. A good example is [`plan-guard.test.ts`](src/lib/__tests__/plan-guard.test.ts), which checks every feature against both the free and the premium plan.
- **Pipeline:** [`.github/workflows/ci.yml`](.github/workflows/ci.yml).
- **Coverage gate config:** [`vitest.config.ts`](vitest.config.ts). Every exclusion is commented with its reason, so the threshold isn't met by hiding code.
- **Strategy document:** [`docs/TESTING_STRATEGY.md`](docs/TESTING_STRATEGY.md) covers the pyramid, test data management and the BDD workflow.

## Roadmap (quality side)

- [ ] Cross-user isolation tests (403) for `/api/checklists`, `/api/runs` and `/api/user-templates`
- [ ] Run the E2E and API suites in CI against a preview deployment
- [ ] Turn on accessibility checks (`cypress-axe` is installed; `cy.checkA11y()` on key pages)
- [ ] Publish HTML test and coverage reports to GitHub Pages

Product roadmap: the AI agent (RAG + chat) and paid plans are planned. See [`docs/IMPLEMENTATION_PLAN.md`](docs/IMPLEMENTATION_PLAN.md).

---

## Stack

Next.js 16 (App Router) · NextAuth v5 (Google OAuth) · Prisma 6 + MongoDB Atlas · Tailwind CSS v4 · Zustand · Vitest · Cypress

## Run it locally

```bash
npm install
cp .env.example .env.local
npm run dev            # http://localhost:3000
```

No database or Google account needed to explore the app: with only `DEV_USER_EMAIL` set, the app creates a mock session and uses fixture data.

```env
DEV_USER_EMAIL="dev@qa-agent.local"
DEV_USER_NAME="Dev User"
NEXTAUTH_SECRET="any-long-random-string"
NEXTAUTH_URL="http://localhost:3000"
```

Optional, for a real database and real login:

```env
DATABASE_URL="mongodb+srv://<user>:<password>@<cluster>.mongodb.net/<dbname>?retryWrites=true&w=majority"
GOOGLE_CLIENT_ID="..."
GOOGLE_CLIENT_SECRET="..."
```

Then `npm run db:push && npm run db:seed` to create the schema and seed the checklist templates. The Google OAuth redirect URI is `http://localhost:3000/api/auth/callback/google`.

## Scripts

| Command                               | What it does                                                    |
| ------------------------------------- | --------------------------------------------------------------- |
| `npm run test`                        | Unit tests (Vitest, watch mode)                                 |
| `npm run test:coverage`               | Unit tests with coverage and the 80% gate                       |
| `npm run cypress:run:ct`              | Component tests                                                 |
| `npm run cypress:run:e2e`             | E2E (BDD) and API tests; start the app first with `npm run dev` |
| `npm run cypress:open`                | Cypress interactive runner                                      |
| `npm run lint` / `npm run typecheck`  | ESLint / TypeScript                                             |
| `npm run db:push` / `npm run db:seed` | Sync the Prisma schema / seed data                              |

## Project structure

```
src/
  app/            # App Router pages and API route handlers
  components/     # React components (+ __tests__)
  lib/            # Auth, Prisma, domain logic (+ __tests__)
  stores/         # Zustand stores (+ __tests__)
cypress/
  e2e/features/   # Gherkin specs
  e2e/api/        # API tests
  component/      # Component tests
  support/        # Step definitions and setup
docs/             # Architecture, testing strategy, plans
```
