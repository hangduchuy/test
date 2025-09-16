export default class LoginPage {
  static emailInput = (): Cypress.Chainable => cy.get('input[name=email]');

  static passwordInput = (): Cypress.Chainable => cy.get('input[name=password]');

  // static rememberMeCheck = (): Cypress.Chainable => cy.get('input[name=rememberMe]');

  static submitBtn = (): Cypress.Chainable => cy.get('button[type=submit]');
}
