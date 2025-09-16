export default class TransactionPage {
  static createBtn = (): Cypress.Chainable =>
    cy.get('div button.ant-btn.ant-btn-primary.gx-pulse-effect.gx-m-0[type=button]');

  static transactionRef = (ref: string): Cypress.Chainable => cy.get(`a.gx-font-weight-medium:contains(${ref})`);

  static headerCreateTransactionButton = (): Cypress.Chainable =>
    cy.get('.base-head-upper .header-side .ant-btn').first();

  static transactionTableRows = () => cy.get('.ant-table-row');

  static firstTransactionTableRow = () => TransactionPage.transactionTableRows().eq(0);

  static firstNotaryTableRow = () => TransactionPage.firstTransactionTableRow().get('.gx-align-items-center').eq(1);

  static assignClientButton = () => cy.get('.assign-client-button');

  static transactionDetailTabBar = () => cy.get('.ant-tabs-nav-wrap');

  static transactionDetailTabSectionHeader = (index = 0) => cy.get('.transaction-form-section-header').eq(index);

  static transactionDetailTabSectionHeaderButton = (index = 0) =>
    TransactionPage.transactionDetailTabSectionHeader(index).find('.ant-btn');

  static transactionDetailTabSectionContent = (index = 0) => cy.get('.transaction-detail-content').eq(index);

  static transactionDetailTabAppointmentSectionRow = (index = 0) =>
    cy.root().find(`:nth-child(${index + 1}) > .ant-collapse-header`);

  static transactionMessageTabAppointmentRow = (index = 0) =>
    cy.root().find(`.transaction-message-appointments-collapse .conversation-card`).eq(index);

  static transactionMessageTabChatInput = () => cy.get('.ant-form > .chat-input input');

  static transactionMessageTabChatInputEnterButton = () => cy.get('.ant-form > .chat-input .ant-btn');

  static toggleAutogenerateShippingLabel = () => cy.get('.input-outer-container.name-autoGenShippingLabel button');

  static transactionSignatory = () => cy.get('.ant-tabs-nav-list .ant-tabs-tab').eq(1);

  static transactionSignatoryCreate = () => cy.get('.ant-collapse');

  static appointmentDetail = () => cy.get('.transaction-form-container .ant-collapse');

  static rateBtn = (): Cypress.Chainable => cy.get('.rate-btn');
}
