import UserHeaderBtnGroup from '../../integration/pages/UserHeaderBtnGroup';

function logout(): void {
  UserHeaderBtnGroup.dropdownIcon().click();
  UserHeaderBtnGroup.logoutBtn().click();
  cy.location('pathname').should('eq', '/signin');
}

Cypress.Commands.add('logout', logout);
