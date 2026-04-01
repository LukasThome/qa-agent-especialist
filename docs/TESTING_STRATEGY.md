# Testing Strategy

## Overview

This project strictly follows a Behavior-Driven Development (BDD) approach to ensure that the software meets the business requirements defined by the stakeholders. All testing layers are implemented in TypeScript.

## 1. Testing Pyramid

### 1.1. End-to-End (E2E) & UI Testing

- **Framework**: [Cypress](https://www.cypress.io/)
- **BDD Integration**: [cypress-cucumber-preprocessor](https://github.com/badeball/cypress-cucumber-preprocessor)
- **Scope**: Testing user flows starting from the browser (e.g., logging in via SSO, chatting with the AI agent, navigating checklists).
- **Structure**:
  - `cypress/e2e/features/*.feature`: Gherkin scenario definitions.
  - `cypress/support/step_definitions/*.ts`: TypeScript implementation of the steps.

### 1.2. API Testing

- **Framework**: Cypress (utilizing `cy.request()`) + Cucumber.
- **Scope**: Validating the Next.js API routes independently of the UI.
- **Examples**:
  - Verifying the `/api/checklists` endpoint returns valid JSON schemas.
  - Ensuring unauthenticated API calls return `401 Unauthorized`.
  - **Authorization isolation**: Verifying that user A's session token cannot access user B's chat history (`GET /api/chat/history` with another user's session must return `403 Forbidden`).
  - Verifying that the `/api/chat` route returns `429 Too Many Requests` when the free-tier quota is exceeded.
  - Verifying that the encrypted LLM API key stored in the DB is not returned in plaintext in any API response.

### 1.3. Component Testing

- **Framework**: [Cypress Component Testing](https://docs.cypress.io/guides/component-testing/overview) (chosen for consistency with the E2E layer — single tool, single config).
- **Scope**: Mounting isolated React components (e.g., `<ChecklistCard />`, `<ChatBubble />`, `<ProgressBar />`, `<PlanBadge />`) to verify rendering, prop handling, e local state changes without spinning up the entire Next.js server.
- **Language**: TypeScript.
- **Coverage target**: **≥ 80%** de componentes cobertos (por linhas renderizadas e branches de props/estado).
- **Coverage tool**: [`@cypress/code-coverage`](https://github.com/cypress-io/code-coverage) com instrumentação via `babel-plugin-istanbul` (ou `vite-plugin-istanbul` se usando Vite como bundler nos testes de componente).
- **Relatório**: gerado em `coverage/` e enviado como artefato no CI.
- O CI **falha** se o threshold de 80% não for atingido.

### 1.4. Unit Testing

- **Framework**: [Vitest](https://vitest.dev/) (chosen for its native TypeScript support and speed in the Next.js/ESM ecosystem).
- **Scope**: Testing isolated business logic, utility functions, and backend services (e.g., the function that formats the RAG prompt for Vertex AI, date formatters, data transformation functions, encryption helpers, `PlanGuard`).
- **Coverage target**: **≥ 80%** de statements, branches, functions e lines.
- **Coverage tool**: `@vitest/coverage-v8` (integrado ao Vitest, sem dependências extras).
- **Configuração** (`vitest.config.ts`):
  ```typescript
  export default defineConfig({
    test: {
      coverage: {
        provider: "v8",
        reporter: ["text", "lcov", "html"],
        include: ["src/lib/**", "src/utils/**", "src/services/**"],
        exclude: ["src/**/*.test.ts", "src/**/*.spec.ts"],
        thresholds: {
          statements: 80,
          branches: 80,
          functions: 80,
          lines: 80,
        },
      },
    },
  })
  ```
- O build **falha** se qualquer threshold não for atingido (`--coverage` flag no CI).

### 1.5. Accessibility Testing

- **Framework**: [cypress-axe](https://github.com/component-driven/cypress-axe) integrated into E2E flows.
- **Scope**: Run `cy.checkA11y()` on all key pages (`/login`, `/chat`, `/checklists`, `/perfil`) as part of the E2E suite to catch WCAG 2.1 AA violations automatically.

### 1.6. Test Data Management

- Um banco de dados **MongoDB Atlas separado** (environment `test`) é usado para E2E e API tests — nunca o banco de `development` ou `production`.
- A variável de ambiente `DATABASE_URL` aponta para o Atlas de test no CI (configurada como secret no GitHub Actions).
- Antes de cada suite de E2E, as collections relevantes são limpas e re-populadas via `cy.task('db:seed')` / `cy.task('db:reset')`, que executam o script Prisma seed contra o banco de test.
- Testes unitários e de componente usam mocks em memória — **nenhuma conexão real com o MongoDB**.

## 2. BDD Workflow (The 'Three Amigos' Approach)

1. **Discovery**: Business requirements (like a new Checklist feature) are discussed.
2. **Formulation**: The behavior is mapped out into `.feature` files using Gherkin syntax (Given, When, Then).

   ```gherkin
   Feature: QA Checklist Access
     As a QA Engineer
     I want to view checklist templates
     So that I can standardize my testing process

     Scenario: Viewing the available templates
       Given I am logged in via Google SSO
       When I navigate to the "Checklists" page
       Then I should see a list of templates categorized by "Frontend", "Backend", and "Security"
   ```

3. **Automation**: Developers write the step definitions in Cypress/TypeScript to automate the `.feature` file.
4. **Implementation**: Code is written in Next.js to make the test pass (TDD/BDD loop).

## 3. CI/CD Integration (GitHub Actions + Vercel)

### 3.1. Pre-commit (local)

- **Husky + lint-staged**: executa ESLint e TypeScript type-check antes de cada commit.

### 3.2. Pipeline de Pull Request (→ `develop`)

Todos os jobs rodam no GitHub Actions. O PR **não pode ser mergeado** se qualquer job falhar.

```
PR aberto/atualizado
│
├── [job: lint-typecheck]
│     └── ESLint + tsc --noEmit
│
├── [job: unit-tests]
│     └── vitest --coverage
│           └── falha se coverage < 80% (statements, branches, functions, lines)
│           └── envia relatório LCOV para o SonarCloud
│
├── [job: component-tests]
│     └── Cypress Component Tests + @cypress/code-coverage
│           └── falha se coverage < 80%
│
├── [job: sonarcloud]  ← depende de unit-tests e component-tests
│     └── SonarCloud Scan (sonar-project.properties)
│           └── Quality Gate: coverage ≥ 80%, 0 bugs críticos, 0 vulnerabilidades
│           └── Comenta resultado no PR
│
└── [job: trivy]
      └── Trivy vulnerability scan (imagem Docker / dependências npm)
            └── falha em vulnerabilidades CRITICAL ou HIGH
            └── relatório enviado como artefato no PR
```

### 3.3. Pipeline de Staging (Preview Deploy na Vercel)

```
Merge em develop → Vercel gera Preview URL
│
├── [job: e2e-tests]
│     └── Cypress E2E + API tests contra a Preview URL
│           └── DATABASE_URL aponta para MongoDB Atlas (env: test)
│
└── [job: accessibility]
      └── cypress-axe em todas as páginas principais
```

### 3.4. Pipeline de Produção (merge em `main`)

```
Merge em main → Vercel deploy em produção
│
└── [job: smoke-tests]
      └── Cypress smoke suite contra a URL de produção
            └── Verifica: login redirect, listagem de checklists, health do endpoint de chat
```

### 3.5. SonarCloud — Configuração

Arquivo `sonar-project.properties` na raiz do projeto:

```properties
sonar.projectKey=qa-agent-especialist
sonar.organization=<sua-org>
sonar.sources=src
sonar.exclusions=**/*.test.ts,**/*.spec.ts,**/node_modules/**
sonar.javascript.lcov.reportPaths=coverage/lcov.info
sonar.coverage.exclusions=src/app/**,src/pages/**,src/**/*.config.ts
sonar.qualitygate.wait=true
```

### 3.6. Trivy — Configuração

```yaml
# Exemplo do step no GitHub Actions
- name: Run Trivy vulnerability scan
  uses: aquasecurity/trivy-action@master
  with:
    scan-type: "fs"
    scan-ref: "."
    severity: "CRITICAL,HIGH"
    exit-code: "1"
    format: "sarif"
    output: "trivy-results.sarif"
```

### 3.7. Coverage Report no PR

O GitHub Actions comenta automaticamente no PR com o resumo de coverage:

```
| Layer      | Statements | Branches | Functions | Lines  |
|------------|------------|----------|-----------|--------|
| Unit       | 84%        | 81%      | 88%       | 83%    |
| Component  | 82%        | 80%      | 85%       | 82%    |
```

> **Note on untestable steps**: The step _"a resposta do Agente deve estar estritamente baseada nos PDFs/livros de QA registrados"_ in `02_ai_agent_chat.feature` cannot be reliably automated. It is classified as a **manual exploratory test** to be executed by a QA engineer during sprint review. The automated suite will only verify that a non-empty Markdown response is returned.
