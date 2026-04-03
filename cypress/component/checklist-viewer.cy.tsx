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
    { id: "sec-02", content: "Validar autenticação JWT", order: 2 },
    {
      id: "sec-03",
      content: "Testar rate limiting",
      order: 3,
      steps: ["Passo 1", "`curl {{BASE_URL}}/api`"],
    },
  ],
}

describe("<ChecklistViewer />", () => {
  beforeEach(() => {
    useChecklistStore.setState({ itemStates: {}, itemNotes: {} })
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

  it("marks an item as passed when pass button is clicked", () => {
    cy.get('[data-testid="checklist-item"]')
      .first()
      .find('[data-testid="pass-button"]')
      .click()
    cy.get('[data-testid="checklist-item"]')
      .first()
      .find('[data-testid="pass-button"]')
      .should("have.attr", "aria-pressed", "true")
  })

  it("updates progress to 33% after marking one item as passed", () => {
    cy.get('[data-testid="checklist-item"]')
      .first()
      .find('[data-testid="pass-button"]')
      .click()
    cy.get('[data-testid="progress-value"]').should("contain.text", "33%")
  })

  it("resets item to pending when pass button is clicked again", () => {
    cy.get('[data-testid="checklist-item"]')
      .first()
      .find('[data-testid="pass-button"]')
      .click()
      .click()
    cy.get('[data-testid="checklist-item"]')
      .first()
      .find('[data-testid="pass-button"]')
      .should("have.attr", "aria-pressed", "false")
    cy.get('[data-testid="progress-value"]').should("contain.text", "0%")
  })

  it("marks an item as failed when fail button is clicked", () => {
    cy.get('[data-testid="checklist-item"]')
      .first()
      .find('[data-testid="fail-button"]')
      .click()
    cy.get('[data-testid="checklist-item"]')
      .first()
      .find('[data-testid="fail-button"]')
      .should("have.attr", "aria-pressed", "true")
  })

  it("shows note textarea when item is marked as failed", () => {
    cy.get('[data-testid="checklist-item"]')
      .first()
      .find('[data-testid="fail-button"]')
      .click()
    cy.get('[data-testid="checklist-item"]')
      .first()
      .find('[data-testid="item-note-input"]')
      .should("be.visible")
  })

  it("hides note textarea when failed item is reset to pending", () => {
    cy.get('[data-testid="checklist-item"]')
      .first()
      .find('[data-testid="fail-button"]')
      .click()
      .click()
    cy.get('[data-testid="checklist-item"]')
      .first()
      .find('[data-testid="item-note-input"]')
      .should("not.exist")
  })

  it("saves a note typed in the textarea", () => {
    cy.get('[data-testid="checklist-item"]')
      .first()
      .find('[data-testid="fail-button"]')
      .click()
    cy.get('[data-testid="item-note-input"]').first().type("Falhou no Firefox")
    cy.get('[data-testid="item-note-input"]')
      .first()
      .should("have.value", "Falhou no Firefox")
  })

  it("failed items do not count toward progress", () => {
    cy.get('[data-testid="checklist-item"]')
      .first()
      .find('[data-testid="fail-button"]')
      .click()
    cy.get('[data-testid="progress-value"]').should("contain.text", "0%")
  })

  it("reaches 100% when all items are marked as passed", () => {
    cy.get('[data-testid="pass-button"]').each(($btn) => {
      cy.wrap($btn).click()
    })
    cy.get('[data-testid="progress-value"]').should("contain.text", "100%")
  })

  it("renders the export button", () => {
    cy.get('[data-testid="export-button"]').should("be.visible")
  })

  it("renders the stats summary", () => {
    cy.get('[data-testid="stats-summary"]').should("be.visible")
  })

  it("shows expand button only for items with steps", () => {
    cy.get('[data-testid="expand-steps-button"]').should("have.length", 1)
  })

  it("expands and shows steps when expand button is clicked", () => {
    cy.get('[data-testid="expand-steps-button"]').click()
    cy.get('[data-testid="item-steps"]').should("be.visible")
  })

  it("renders a code block step with copy button", () => {
    cy.get('[data-testid="expand-steps-button"]').click()
    cy.get('[data-testid="item-steps"]')
      .find("button[aria-label='Copiar']")
      .should("exist")
  })
})
