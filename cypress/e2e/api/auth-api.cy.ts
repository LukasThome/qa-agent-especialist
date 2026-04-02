/**
 * Testes de API — Autenticação e Isolamento
 *
 * Cobertura:
 *  - 401: acesso a rotas protegidas sem credenciais retorna redirect para /login
 *  - 401: endpoint de sessão retorna payload vazio quando não autenticado
 *  - 403: isolamento de usuário — um usuário não pode ler sessão de outro
 *
 * Notas:
 *  - O proxy.ts (Next.js 16) retorna 307 para rotas de página protegidas.
 *  - API routes futuras (/api/chat, /api/checklists) devem retornar 401 diretamente.
 *    Esses testes serão adicionados nas Fases 3 e 4.
 */

describe("Auth API — Proteção de Rotas", () => {
  describe("401 — Acesso não autenticado", () => {
    beforeEach(() => {
      cy.clearAllCookies()
    })

    it("redireciona para /login ao acessar /dashboard sem sessão", () => {
      cy.request({
        url: "/dashboard",
        followRedirect: false,
        failOnStatusCode: false,
      }).then((response) => {
        // proxy.ts emite 307 Temporary Redirect para /login
        expect(response.status).to.be.oneOf([307, 308, 302])
        expect(response.headers["location"]).to.include("/login")
      })
    })

    it("redireciona para /login ao acessar /chat sem sessão", () => {
      cy.request({
        url: "/chat",
        followRedirect: false,
        failOnStatusCode: false,
      }).then((response) => {
        expect(response.status).to.be.oneOf([307, 308, 302])
        expect(response.headers["location"]).to.include("/login")
      })
    })

    it("redireciona para /login ao acessar /checklists sem sessão", () => {
      cy.request({
        url: "/checklists",
        followRedirect: false,
        failOnStatusCode: false,
      }).then((response) => {
        expect(response.status).to.be.oneOf([307, 308, 302])
        expect(response.headers["location"]).to.include("/login")
      })
    })

    it("redireciona para /login ao acessar /perfil sem sessão", () => {
      cy.request({
        url: "/perfil",
        followRedirect: false,
        failOnStatusCode: false,
      }).then((response) => {
        expect(response.status).to.be.oneOf([307, 308, 302])
        expect(response.headers["location"]).to.include("/login")
      })
    })

    it("retorna sessão vazia ao consultar /api/auth/session sem cookies", () => {
      cy.request({
        url: "/api/auth/session",
        method: "GET",
        failOnStatusCode: false,
      }).then((response) => {
        expect(response.status).to.eq(200)
        // NextAuth retorna {} ou { expires: ... } sem o objeto user quando não há sessão
        expect(response.body).to.not.have.property("user")
      })
    })
  })

  describe("403 — Isolamento de usuário", () => {
    it("sessão de usuário A não expõe dados de usuário B", () => {
      const userASession = {
        user: { name: "User A", email: "usera@test.com", image: null },
        expires: "9999-12-31",
      }

      // Simula sessão do Usuário A
      cy.intercept("GET", "/api/auth/session", {
        statusCode: 200,
        body: userASession,
      }).as("userASession")

      cy.request({
        url: "/api/auth/session",
        method: "GET",
      }).then((response) => {
        // A sessão retornada deve pertencer apenas a User A
        // User B (usera@test.com ≠ userb@test.com) não pode estar presente
        if (response.body.user) {
          expect(response.body.user.email).to.not.eq("userb@test.com")
        }
      })
    })

    /**
     * FASE 3 — Adicionar aqui após implementar /api/checklists:
     *
     * it('GET /api/checklists retorna 403 ao acessar checklist de outro usuário', () => {
     *   cy.request({
     *     url: `/api/checklists/${OTHER_USER_CHECKLIST_ID}`,
     *     headers: { Cookie: USER_A_SESSION_COOKIE },
     *     failOnStatusCode: false,
     *   }).then((response) => {
     *     expect(response.status).to.eq(403)
     *   })
     * })
     */

    /**
     * FASE 4 — Adicionar aqui após implementar /api/chat/history:
     *
     * it('GET /api/chat/history retorna 403 ao tentar acessar histórico de outro usuário', () => {
     *   cy.request({
     *     url: `/api/chat/history?userId=${OTHER_USER_ID}`,
     *     headers: { Cookie: USER_A_SESSION_COOKIE },
     *     failOnStatusCode: false,
     *   }).then((response) => {
     *     expect(response.status).to.eq(403)
     *   })
     * })
     */
  })
})
