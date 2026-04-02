import { ProgressBar } from "../../src/components/progress-bar"

describe("<ProgressBar />", () => {
  it("renders the progress fill at the correct width", () => {
    cy.mount(<ProgressBar value={60} />)
    cy.get('[data-testid="progress-fill"]')
      .should("have.attr", "aria-valuenow", "60")
      .and("have.css", "width")
  })

  it("renders with label and percentage text", () => {
    cy.mount(<ProgressBar value={75} label="Progresso" />)
    cy.contains("Progresso").should("be.visible")
    cy.get('[data-testid="progress-value"]').should("contain.text", "75%")
  })

  it("clamps value to 0 when negative", () => {
    cy.mount(<ProgressBar value={-10} />)
    cy.get('[data-testid="progress-fill"]').should(
      "have.attr",
      "aria-valuenow",
      "0"
    )
  })

  it("clamps value to 100 when above 100", () => {
    cy.mount(<ProgressBar value={150} />)
    cy.get('[data-testid="progress-fill"]').should(
      "have.attr",
      "aria-valuenow",
      "100"
    )
  })

  it("renders at 0% correctly", () => {
    cy.mount(<ProgressBar value={0} label="Progresso" />)
    cy.get('[data-testid="progress-value"]').should("contain.text", "0%")
  })

  it("renders at 100% correctly", () => {
    cy.mount(<ProgressBar value={100} label="Concluído" />)
    cy.get('[data-testid="progress-value"]').should("contain.text", "100%")
  })

  it("has correct ARIA attributes", () => {
    cy.mount(<ProgressBar value={45} />)
    cy.get('[role="progressbar"]')
      .should("have.attr", "aria-valuemin", "0")
      .and("have.attr", "aria-valuemax", "100")
      .and("have.attr", "aria-valuenow", "45")
  })

  it("does not render label text when label prop is omitted", () => {
    cy.mount(<ProgressBar value={50} />)
    cy.get('[data-testid="progress-value"]').should("not.exist")
  })
})
