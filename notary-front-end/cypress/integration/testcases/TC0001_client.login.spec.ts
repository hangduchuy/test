// import { clientEmployeeAccount } from '../constants/auth.constants';
// import { LOGIN_ROUTE } from '../../constants/general.constants';
import ROUTES from '../constants/routes.constants';

describe('client login', () => {
  it('redirect to login', () => {
    cy.visit('/');
    cy.location('pathname').should('include', ROUTES.SIGN_IN);
    // });
    // it('app should login', () => {
    //   cy.login(clientEmployeeAccount);
    //   cy.location('pathname').should('eq', '/');
  });
});
