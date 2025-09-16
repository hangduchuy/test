class CreateTransactionPage {
  refInput = (): Cypress.Chainable => cy.get('input[name=reference]');

  descInput = (): Cypress.Chainable => cy.get('input[name=description]');

  dropdownServiceTypeBtn = (): Cypress.Chainable => cy.get('span.ant-select-selection-search input[type=search]');

  serviceTypeInput = (): Cypress.Chainable => cy.get('span.ant-select-selection-search input[type=search]');

  itemServiceTypeList = (): Cypress.Chainable =>
    cy.get(
      'div.ant-select-item.ant-select-item-option.ant-select-item-option-active div.ant-select-item-option-content',
    );

  // signatory
  addSignatoryBtn = (): Cypress.Chainable =>
    cy.get(':nth-child(3) > .ant-row-middle > [style="flex: 1 1 auto;"] > .ant-btn > span');

  signatoryFirstNameInput = (): Cypress.Chainable => cy.get('input.ant-input[name=firstName]');

  signatoryLastNameInput = (): Cypress.Chainable => cy.get('input.ant-input[name=lastName]');

  signatoryEmailInput = (): Cypress.Chainable => cy.get('input.ant-input[name=email]');

  signatoryPhoneInput = (): Cypress.Chainable => cy.get('input.ant-input[name=phone]');

  signatoryAddress1Input = (): Cypress.Chainable => cy.get('input.ant-input[name=address1]');

  signatoryAddress2Input = (): Cypress.Chainable => cy.get('input.ant-input[name=address2]');

  signatoryCityInput = (): Cypress.Chainable => cy.get('input.ant-input[name=city]');

  signatoryZipInput = (): Cypress.Chainable => cy.get('input.ant-input[name=zip]');

  signatoryAddressList = (): Cypress.Chainable => cy.get('div.suggestions-wrapper ul.suggestions li a');

  signatorySubmit = (): Cypress.Chainable => cy.get(':nth-child(2) > .ant-col > .ant-btn-primary > span');

  // appointment
  addAppointmentBtn = (): Cypress.Chainable =>
    cy.get(':nth-child(4) > .ant-row > [style="flex: 1 1 auto;"] > .ant-btn > span');

  selectSignatoryInput = (): Cypress.Chainable => cy.get('.ant-select-selection-overflow');

  signatoryList = (signatory: string): Cypress.Chainable =>
    cy.get(`
    div.ant-select-item-option-content:contains(${signatory})
    `);

  outSideClick = (): Cypress.Chainable => cy.get('#rcDialogTitle1');

  datePickerInput = (): Cypress.Chainable =>
    cy.get(':nth-child(1) > .sc-eLgOdN > .sc-fubCfw > .sc-pFZIQ > .ant-picker > .ant-picker-input > input');

  dateItemPicked = (): Cypress.Chainable =>
    cy.get(`div.ant-picker-cell-inner:contains(${new Date().getDate().toString()})`);

  timePickerInput = (): Cypress.Chainable =>
    cy.get(':nth-child(2) > .sc-eLgOdN > .sc-fubCfw > .sc-pFZIQ > .ant-picker > .ant-picker-input > input');

  timePickNow = (): Cypress.Chainable => cy.get(`a.ant-picker-now-btn:contains(Now)`);

  appointmentAddress1Input = (): Cypress.Chainable => cy.get('input.ant-input[name=address1]');

  appointmentAddress2Input = (): Cypress.Chainable => cy.get('input.ant-input[name=address2]');

  appointmentCityInput = (): Cypress.Chainable => cy.get('input.ant-input[name=city]');

  appointmentZipInput = (): Cypress.Chainable => cy.get('input.ant-input[name=zip]');

  appointmentAddressList = (): Cypress.Chainable => cy.get('div.suggestions-wrapper ul.suggestions li a');

  submitAppointmentBtn = (): Cypress.Chainable => cy.get(':nth-child(2) > .ant-col > .ant-btn-primary > span');

  // transaction
  saveTransactionBtn = (): Cypress.Chainable =>
    cy.get('.submit-transaction-button-container > .ant-row > .ant-col > .ant-btn > span');
}
export default CreateTransactionPage;
