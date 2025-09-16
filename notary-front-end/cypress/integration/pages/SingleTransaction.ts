export default class SingleTransaction {
  static appointmentItem = (): Cypress.Chainable => cy.get('.ant-collapse-item');

  static searchNotariesButton = (): Cypress.Chainable => cy.get('.search-notaries-btn');

  static returnDocumentTab = (): Cypress.Chainable => cy.get('.ant-tabs-nav-list .ant-tabs-tab').eq(3);
}
