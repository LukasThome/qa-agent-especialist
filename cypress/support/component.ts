import "@cypress/code-coverage/support"
import "cypress-axe"
import { mount } from "cypress/react"

// Augment Cypress Chainable to include `mount`
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Cypress {
    interface Chainable {
      mount: typeof mount
    }
  }
}

Cypress.Commands.add("mount", mount)
