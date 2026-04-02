import { ChecklistCard } from "../../src/components/checklist-card"
import type { TemplateDto } from "../../src/lib/checklists"

const SECURITY_TEMPLATE: TemplateDto = {
  id: "mock-id-1",
  title: "Checklist de Segurança de API",
  description: "Validações essenciais de segurança para APIs REST e GraphQL.",
  category: "SECURITY",
  itemCount: 10,
  locale: "pt",
}

const FRONTEND_TEMPLATE: TemplateDto = {
  id: "mock-id-2",
  title: "Checklist de Frontend",
  description: null,
  category: "FRONTEND",
  itemCount: 8,
  locale: "pt",
}

describe("<ChecklistCard />", () => {
  it("renders title and category badge", () => {
    cy.mount(<ChecklistCard template={SECURITY_TEMPLATE} />)
    cy.get('[data-testid="template-title"]').should(
      "contain.text",
      "Checklist de Segurança de API"
    )
    cy.get('[data-testid="category-badge"]').should("contain.text", "Segurança")
  })

  it("renders item count", () => {
    cy.mount(<ChecklistCard template={SECURITY_TEMPLATE} />)
    cy.get('[data-testid="item-count"]').should("contain.text", "10 itens")
  })

  it("renders description when provided", () => {
    cy.mount(<ChecklistCard template={SECURITY_TEMPLATE} />)
    cy.contains("Validações essenciais de segurança").should("be.visible")
  })

  it("does not render description when null", () => {
    cy.mount(<ChecklistCard template={FRONTEND_TEMPLATE} />)
    cy.contains("Validações essenciais").should("not.exist")
  })

  it("links to the correct checklist detail URL", () => {
    cy.mount(<ChecklistCard template={SECURITY_TEMPLATE} />)
    cy.get('[data-testid="checklist-card"]').should(
      "have.attr",
      "href",
      "/checklists/mock-id-1"
    )
  })

  it("renders Frontend category badge with correct label", () => {
    cy.mount(<ChecklistCard template={FRONTEND_TEMPLATE} />)
    cy.get('[data-testid="category-badge"]').should("contain.text", "Frontend")
  })

  it("renders all 5 categories with correct labels", () => {
    const categories: Array<{ category: string; label: string }> = [
      { category: "SECURITY", label: "Segurança" },
      { category: "FRONTEND", label: "Frontend" },
      { category: "BACKEND", label: "Backend" },
      { category: "ACCESSIBILITY", label: "Acessibilidade" },
      { category: "PERFORMANCE", label: "Performance" },
    ]

    categories.forEach(({ category, label }) => {
      const template: TemplateDto = {
        id: `id-${category}`,
        title: `Template ${category}`,
        description: null,
        category,
        itemCount: 5,
        locale: "pt",
      }
      cy.mount(<ChecklistCard template={template} />)
      cy.get('[data-testid="category-badge"]').should("contain.text", label)
    })
  })
})
