import { CategoryFilter } from "../../src/components/category-filter"

describe("<CategoryFilter />", () => {
  it("renders 'Todos' button and all 5 category pills", () => {
    cy.mount(<CategoryFilter active={null} onChange={cy.stub()} />)
    cy.get('[data-testid="filter-all"]').should("contain.text", "Todos")
    cy.contains("Segurança").should("be.visible")
    cy.contains("Frontend").should("be.visible")
    cy.contains("Backend").should("be.visible")
    cy.contains("Acessibilidade").should("be.visible")
    cy.contains("Performance").should("be.visible")
  })

  it("highlights 'Todos' when active is null", () => {
    cy.mount(<CategoryFilter active={null} onChange={cy.stub()} />)
    cy.get('[data-testid="filter-all"]').should("have.class", "bg-[#00d4ff]/20")
  })

  it("highlights the active category button", () => {
    cy.mount(<CategoryFilter active="BACKEND" onChange={cy.stub()} />)
    cy.get('[data-testid="filter-backend"]').should(
      "have.class",
      "bg-[#00d4ff]/20"
    )
  })

  it("calls onChange with null when 'Todos' is clicked", () => {
    const onChange = cy.stub().as("onChange")
    cy.mount(<CategoryFilter active="SECURITY" onChange={onChange} />)
    cy.get('[data-testid="filter-all"]').click()
    cy.get("@onChange").should("have.been.calledWith", null)
  })

  it("calls onChange with the category when a pill is clicked", () => {
    const onChange = cy.stub().as("onChange")
    cy.mount(<CategoryFilter active={null} onChange={onChange} />)
    cy.get('[data-testid="filter-security"]').click()
    cy.get("@onChange").should("have.been.calledWith", "SECURITY")
  })

  it("calls onChange with FRONTEND when Frontend is clicked", () => {
    const onChange = cy.stub().as("onChange")
    cy.mount(<CategoryFilter active={null} onChange={onChange} />)
    cy.get('[data-testid="filter-frontend"]').click()
    cy.get("@onChange").should("have.been.calledWith", "FRONTEND")
  })

  it("has aria-label on the group for accessibility", () => {
    cy.mount(<CategoryFilter active={null} onChange={cy.stub()} />)
    cy.get('[data-testid="category-filter"]').should(
      "have.attr",
      "aria-label",
      "Filtrar por categoria"
    )
  })
})
