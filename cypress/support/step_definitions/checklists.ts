import { Given, When, Then } from "cypress-cucumber-preprocessor/steps"

// ---------------------------------------------------------------------------
// Fixtures reutilizadas nos cenários
// ---------------------------------------------------------------------------

const MOCK_TEMPLATES = [
  {
    id: "tpl-security",
    title: "Checklist de Segurança de API",
    description: "Validações essenciais de segurança para APIs REST e GraphQL.",
    category: "SECURITY",
    itemCount: 10,
    locale: "pt",
  },
  {
    id: "tpl-frontend",
    title: "Checklist de Frontend",
    description: "Validações de qualidade para interfaces web.",
    category: "FRONTEND",
    itemCount: 10,
    locale: "pt",
  },
  {
    id: "tpl-backend",
    title: "Checklist de Testes de Backend",
    description: "Cobertura de testes para APIs de backend.",
    category: "BACKEND",
    itemCount: 10,
    locale: "pt",
  },
]

const MOCK_SESSION = {
  user: { name: "QA Tester", email: "qa@test.com", image: null },
  expires: "9999-12-31",
}

const MOCK_TEMPLATE_DETAIL = {
  id: "tpl-security",
  title: "Checklist de Segurança de API",
  description: "Validações essenciais de segurança para APIs REST e GraphQL.",
  category: "SECURITY",
  itemCount: 10,
  locale: "pt",
  items: [
    { id: "sec-01", content: "Verificar headers de CORS", order: 1 },
    { id: "sec-02", content: "Validar autenticação JWT", order: 2 },
    { id: "sec-03", content: "Testar rate limiting", order: 3 },
    {
      id: "sec-04",
      content: "Verificar exposição de dados sensíveis",
      order: 4,
    },
    { id: "sec-05", content: "Testar SQL/NoSQL injection", order: 5 },
    {
      id: "sec-06",
      content: "Verificar autorização em todos os endpoints",
      order: 6,
    },
    {
      id: "sec-07",
      content: "Testar respostas com dados de outros usuários",
      order: 7,
    },
    {
      id: "sec-08",
      content: "Validar que tokens expirados retornam 401",
      order: 8,
    },
    {
      id: "sec-09",
      content: "Verificar logs de auditoria para ações sensíveis",
      order: 9,
    },
    { id: "sec-10", content: "Testar HTTPS obrigatório", order: 10 },
  ],
}

// ---------------------------------------------------------------------------
// Background helpers
// ---------------------------------------------------------------------------

function mockAuthenticatedSession() {
  cy.intercept("GET", "/api/auth/session", {
    statusCode: 200,
    body: MOCK_SESSION,
  }).as("mockSession")
}

// ---------------------------------------------------------------------------
// Background steps
// ---------------------------------------------------------------------------

Given("eu estou autenticado no sistema", () => {
  mockAuthenticatedSession()
})

Given(
  "o banco de dados contém templates de checklist (ex: {string}, {string})",
  (_ex1: string, _ex2: string) => {
    cy.intercept("GET", "/api/checklists*", {
      statusCode: 200,
      body: MOCK_TEMPLATES,
    }).as("mockChecklists")
  }
)

// ---------------------------------------------------------------------------
// Empty state
// ---------------------------------------------------------------------------

Given("que o banco de dados não contém nenhum template de checklist", () => {
  cy.intercept("GET", "/api/checklists*", {
    statusCode: 200,
    body: [],
  }).as("mockEmptyChecklists")
})

// ---------------------------------------------------------------------------
// Category filter scenario
// ---------------------------------------------------------------------------

Given(
  "que existem templates das categorias {string}, {string} e {string}",
  (_cat1: string, _cat2: string, _cat3: string) => {
    cy.intercept("GET", "/api/checklists*", {
      statusCode: 200,
      body: MOCK_TEMPLATES,
    }).as("mockFilterChecklists")
  }
)

// ---------------------------------------------------------------------------
// Detail page
// ---------------------------------------------------------------------------

Given("que eu estou na rota {string}", (route: string) => {
  cy.intercept("GET", "/api/checklists*", {
    statusCode: 200,
    body: MOCK_TEMPLATES,
  }).as("mockChecklistsForDetail")
  cy.visit(route)
})

Given("que eu estou na página de detalhes de um template", () => {
  mockAuthenticatedSession()
  cy.intercept("GET", "/api/checklists/tpl-security", {
    statusCode: 200,
    body: MOCK_TEMPLATE_DETAIL,
  }).as("mockDetail")
  cy.visit(`/checklists/${MOCK_TEMPLATE_DETAIL.id}`)
})

// ---------------------------------------------------------------------------
// Navigation
// ---------------------------------------------------------------------------

When("eu acesso a rota {string}", (route: string) => {
  cy.visit(route)
})

When("eu clico no template {string}", (title: string) => {
  cy.contains(title).click()
})

// ---------------------------------------------------------------------------
// Filter action
// ---------------------------------------------------------------------------

When("eu seleciono o filtro de categoria {string}", (category: string) => {
  cy.contains(category).click()
})

// ---------------------------------------------------------------------------
// Item interaction
// ---------------------------------------------------------------------------

When("eu marco o item {string} como concluído", (itemText: string) => {
  cy.contains('[data-testid="checklist-item"]', itemText)
    .find('input[type="checkbox"]')
    .click()
})

// ---------------------------------------------------------------------------
// Assertions — listing
// ---------------------------------------------------------------------------

Then("eu devo ver uma lista ou grade com todos os templates", () => {
  cy.get('[data-testid="checklists-grid"]').should("be.visible")
  cy.get('[data-testid="checklist-card"]').should("have.length.gte", 1)
})

Then(
  "cada template deve exibir seu {string} e {string}",
  (_field1: string, _field2: string) => {
    cy.get('[data-testid="checklist-card"]').each(($card) => {
      cy.wrap($card)
        .find('[data-testid="template-title"]')
        .should("not.be.empty")
      cy.wrap($card)
        .find('[data-testid="category-badge"]')
        .should("not.be.empty")
    })
  }
)

Then("eu devo ver a mensagem {string}", (message: string) => {
  cy.contains(message).should("be.visible")
})

Then("eu não devo ver nenhum card de template", () => {
  cy.get('[data-testid="checklist-card"]').should("not.exist")
})

Then(
  "eu devo ver apenas os templates da categoria {string}",
  (category: string) => {
    const categoryMap: Record<string, string> = {
      Backend: "Backend",
      Frontend: "Frontend",
      Segurança: "Segurança",
      Acessibilidade: "Acessibilidade",
      Performance: "Performance",
    }
    const label = categoryMap[category] ?? category
    cy.get('[data-testid="checklist-card"]').each(($card) => {
      cy.wrap($card)
        .find('[data-testid="category-badge"]')
        .should("contain.text", label)
    })
  }
)

Then(
  "templates das categorias {string} e {string} não devem ser exibidos",
  (cat1: string, cat2: string) => {
    cy.get('[data-testid="category-badge"]').each(($badge) => {
      expect($badge.text()).to.not.include(cat1)
      expect($badge.text()).to.not.include(cat2)
    })
  }
)

// ---------------------------------------------------------------------------
// Assertions — detail page
// ---------------------------------------------------------------------------

Then("eu devo ser redirecionado para a página de detalhes do template", () => {
  cy.url().should("include", "/checklists/")
})

Then("eu devo ver o título do checklist", () => {
  cy.get('[data-testid="template-title"]')
    .should("be.visible")
    .and("not.be.empty")
})

Then(
  "eu devo ver uma lista de itens verificáveis (checkboxes) relacionados àquele template",
  () => {
    cy.get('[data-testid="checklist-item"]').should("have.length.gte", 1)
    cy.get('input[type="checkbox"]').should("have.length.gte", 1)
  }
)

// ---------------------------------------------------------------------------
// Assertions — interaction
// ---------------------------------------------------------------------------

Then("o checkbox do item deve aparecer marcado", () => {
  cy.get('input[type="checkbox"]:checked').should("have.length.gte", 1)
})

Then(
  "a barra de progresso deve ser atualizada refletindo a porcentagem de conclusão",
  () => {
    cy.get('[data-testid="progress-bar"]').should("be.visible")
    cy.get('[data-testid="progress-value"]').should("not.contain.text", "0%")
  }
)
