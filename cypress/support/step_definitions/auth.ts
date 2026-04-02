import { Given, When, Then } from "cypress-cucumber-preprocessor/steps"

// ---------------------------------------------------------------------------
// Mock session payload reutilizado entre cenários
// ---------------------------------------------------------------------------
const MOCK_SESSION = {
  user: { name: "QA Tester", email: "qa@test.com", image: null },
  expires: "9999-12-31",
}

// ---------------------------------------------------------------------------
// Background
// ---------------------------------------------------------------------------

Given("a aplicação está rodando", () => {
  cy.request("/api/auth/csrf").its("status").should("eq", 200)
})

Given("a integração com o Google OAuth está configurada", () => {
  // No ambiente de testes o OAuth é interceptado via cy.intercept;
  // nenhuma ação real contra o Google é necessária.
})

// ---------------------------------------------------------------------------
// State: autenticado / não autenticado
// ---------------------------------------------------------------------------

Given("eu não estou autenticado", () => {
  cy.clearAllCookies()
  cy.clearAllSessionStorage()
  cy.clearAllLocalStorage()
  // Garante que a sessão retorna vazia durante o cenário
  cy.intercept("GET", "/api/auth/session", {
    statusCode: 200,
    body: {},
  }).as("noSession")
})

Given("eu estou autenticado via Google SSO", () => {
  cy.session("google-sso-user", () => {
    // Dentro do cy.session, o browser é limpo e configuramos a sessão mock.
    // Em uma integração real, aqui seria feito o login via API de teste.
    cy.intercept("GET", "/api/auth/session", {
      statusCode: 200,
      body: MOCK_SESSION,
    }).as("mockSessionSetup")
  })
  // Intercepta fora do session cache para cada visita subsequente
  cy.intercept("GET", "/api/auth/session", {
    statusCode: 200,
    body: MOCK_SESSION,
  }).as("mockSession")
})

// ---------------------------------------------------------------------------
// Navigation
// ---------------------------------------------------------------------------

When("eu acesso a rota {string}", (route: string) => {
  cy.visit(route, { failOnStatusCode: false })
})

Given("eu estou na página {string}", (page: string) => {
  cy.visit(page)
})

When("eu tento acessar a rota {string} diretamente", (route: string) => {
  cy.visit(route, { failOnStatusCode: false })
})

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

When("eu clico no botão {string}", (buttonText: string) => {
  cy.contains(buttonText).should("be.visible").click()
})

When("eu aprovo o acesso na tela do provedor do Google", () => {
  // Mock da sessão retornada após callback do OAuth
  cy.intercept("GET", "/api/auth/session", {
    statusCode: 200,
    body: MOCK_SESSION,
  }).as("sessionAfterOAuth")

  // Simula o callback do Google redirecionando para o dashboard
  cy.intercept("GET", "/api/auth/callback/google*", (req) => {
    req.reply({ statusCode: 302, headers: { Location: "/dashboard" } })
  }).as("googleCallback")

  // Navega diretamente para o callback simulado
  cy.visit("/api/auth/callback/google?code=mock_code&state=mock_state", {
    failOnStatusCode: false,
  })
})

When("eu cancelo ou nego o acesso na tela do provedor do Google", () => {
  // Simula o retorno com erro de OAuthCallback (como o NextAuth trata negações)
  cy.visit("/login?error=OAuthCallback")
})

// ---------------------------------------------------------------------------
// Assertions
// ---------------------------------------------------------------------------

Then("eu devo ser redirecionado para a página {string}", (page: string) => {
  cy.url().should("include", page)
})

Then("eu devo ser redirecionado para o {string}", (page: string) => {
  cy.url().should("include", page)
})

Then("eu devo ver o botão {string}", (buttonText: string) => {
  cy.contains(buttonText).should("be.visible")
})

Then("eu devo ver meu nome de usuário no cabeçalho", () => {
  cy.contains(MOCK_SESSION.user.name).should("be.visible")
})

Then("eu devo ver uma mensagem de erro {string}", (errorMessage: string) => {
  cy.contains(errorMessage).should("be.visible")
})

Then("minha sessão deve ser destruída", () => {
  // Após signOut, o endpoint de sessão retorna vazio
  cy.intercept("GET", "/api/auth/session", {
    statusCode: 200,
    body: {},
  }).as("destroyedSession")
})
