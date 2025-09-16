function fastInputToFields(inputs: Record<string, any>, wrapperClassName?: string, requireAllInput?: boolean): void {
  Object.keys(inputs).forEach((inputName) => {
    const outerClassnames = `${
      wrapperClassName ? `.${wrapperClassName} .input-outer-container.name-${inputName}` : ''
    }.input-outer-container.name-${inputName}`;

    const inputClassnames = `${outerClassnames} input`;

    if (requireAllInput) cy.get(inputClassnames).first().focus().type(inputs[inputName], { force: true });
    else
      cy.root().then((body) => {
        if (body.find(inputClassnames).length === 0) return;
        if (body.find(`${outerClassnames} .ant-select-selector`).length > 0) {
          cy.get(outerClassnames).within(() => {
            cy.get('.ant-select-selector').click();
          });
          cy.get('.ant-select-item.ant-select-item-option').contains(inputs[inputName]).click();
          return;
        }
        if (inputs[inputName] === '') cy.get(inputClassnames).first().focus().clear();
        else cy.get(inputClassnames).first().focus().type(inputs[inputName], { force: true });
      });
  });
}

Cypress.Commands.add('fastInputToFields', fastInputToFields);
export {};
