import CommonElements from '../../integration/pages/CommonElements';

function checkInputLabels(labels: string[], container?: string): void {
  labels.forEach((label) =>
    container ? cy.get(container).contains(label) : CommonElements.inputLabel().contains(label),
  );
}

Cypress.Commands.add('checkInputLabels', checkInputLabels);
