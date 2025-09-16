import { LOGIN_ROUTE } from '../../integration/constants/general.constants';
import ROUTES from '../../integration/constants/routes.constants';
import { User } from '../../integration/constants/user.constants';
import LoginPage from '../../integration/pages/LoginPage';

function login(data: { email: string; password: string }, fixture?: User): void {
  cy.visit('/');
  cy.location().then((loc) => {
    cy.intercept('POST', LOGIN_ROUTE, fixture ? { fixture } : undefined).as('login');
    if (loc.pathname.includes(ROUTES.SIGN_IN)) {
      LoginPage.emailInput().type(data.email);
      LoginPage.passwordInput().type(data.password);
      // LoginPage.rememberMeCheck().check();
      LoginPage.submitBtn().click();
      cy.wait('@login');
    }
  });
}

Cypress.Commands.add('login', login);
