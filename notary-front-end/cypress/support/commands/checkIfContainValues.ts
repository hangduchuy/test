function checkIfContainValues(labels: string[], container?: string): void {
  labels.forEach((label) => (container ? cy.get(container).contains(label) : cy.root().contains(label)));
}

Cypress.Commands.add('checkIfContainValues', checkIfContainValues);
