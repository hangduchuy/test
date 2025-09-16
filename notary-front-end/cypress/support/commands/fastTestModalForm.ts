import CommonElements from '../../integration/pages/CommonElements';

function fastTestModalForm({
  inputs,
  wrapper,
  confirmButtonClassName,
  requireAllInput,
  fixture,
  name,
}: Cypress.IFastTestModalFormProps): void {
  if (fixture) {
    cy.mockGraphql({
      operationName: name,
      fixtureName: fixture,
    });
  }

  cy.fastInputToFields(inputs, wrapper, requireAllInput);
  if (!confirmButtonClassName) CommonElements.defaultConfirmButton(wrapper).click();
  else cy.get(confirmButtonClassName).click();
}

Cypress.Commands.add('fastTestModalForm', fastTestModalForm);
