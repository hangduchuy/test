export default class UserHeaderBtnGroup {
  static dropdownIcon = (): Cypress.Chainable => cy.get('i.icon.icon-chevron-down.gx-fs-xxs');

  static btnGroup = (): Cypress.Chainable =>
    cy.get('div.ant-popover-content div.ant-popover-inner div.ant-popover-inner-content ul.gx-user-popover li');

  static logoutBtn = (): Cypress.Chainable =>
    UserHeaderBtnGroup.btnGroup().get('button.gx-user-profile-btn:contains(Log out)');

  static profileBtn = (): Cypress.Chainable =>
    UserHeaderBtnGroup.btnGroup().get('button.gx-user-profile-btn:contains(My Account)');
}
