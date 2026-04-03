import { ChecklistViewer } from "../../src/components/checklist-viewer"
import type { TemplateDetailDto } from "../../src/lib/checklists"
import { useChecklistStore } from "../../src/stores/checklist-store"

const MOCK_TEMPLATE: TemplateDetailDto = {
  id: "tpl-security",
  title: "Checklist de Segurança de API",
  description: "Desc",
  category: "SECURITY",
  itemCount: 3,
  locale: "pt",
  items: [
    { id: "sec-01", content: "Verificar headers de CORS", order: 1 },
    {
      id: "sec-02",
      content: "Validar autenticação JWT",
      order: 2,
    },
    { id: "sec-03", content: "Testar rate limiting", order: 3 },
  ],
}

describe("<ChecklistViewer />", () => {
  beforeEach(() => {
    useChecklistStore.setState({ checkedItems: {} })
    cy.mount(<ChecklistViewer template={MOCK_TEMPLATE} />)
  })

  it("renders all checklist items", () => {
    cy.get('[data-testid="checklist-item"]').should("have.length", 3)
  })

  it("renders the progress bar", () => {
    cy.get('[data-testid="progress-bar"]').should("be.visible")
  })

  it("starts with progress at 0%", () => {
    cy.get('[data-testid="progress-value"]').should("contain.text", "0%")
  })

  it("renders item text content", () => {
    cy.contains("Verificar headers de CORS").should("be.visible")
    cy.contains("Validar autenticação JWT").should("be.visible")
    cy.contains("Testar rate limiting").should("be.visible")
  })

  it("checks an item when its checkbox is clicked", () => {
    cy.get('[data-testid="checklist-item"]')
      .first()
      .find('input[type="checkbox"]')
      .click()
    cy.get('[data-testid="checklist-item"]')
      .first()
      .find('input[type="checkbox"]')
      .should("be.checked")
  })

  it("updates progress bar after checking an item", () => {
    cy.get('[data-testid="checklist-item"]')
      .first()
      .find('input[type="checkbox"]')
      .click()
    // 1 of 3 = 33%
    cy.get('[data-testid="progress-value"]').should("contain.text", "33%")
  })

  it("unchecks an item when clicked again", () => {
    const checkbox = cy
      .get('[data-testid="checklist-item"]')
      .first()
      .find('input[type="checkbox"]')
    checkbox.click()
    checkbox.click()
    cy.get('[data-testid="checklist-item"]')
      .first()
      .find('input[type="checkbox"]')
      .should("not.be.checked")
  })

  it("reaches 100% when all items are checked", () => {
    cy.get('input[type="checkbox"]').each(($cb) => {
      cy.wrap($cb).click()
    })
    cy.get('[data-testid="progress-value"]').should("contain.text", "100%")
  })
})
