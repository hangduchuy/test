import { GeneralAlias } from '../constants/alias.constants';
import { clientEmployeeAccount } from '../constants/auth.constants';
import { Fixture } from '../constants/fixture.constants';
import ROUTES from '../constants/routes.constants';
import { User } from '../constants/user.constants';
import { loginWithFixture } from '../utils/graphql.utils';
// import { GRAPHQL_ROUTE } from '../constants/general.constants';
// import { LOGIN_ROUTE } from '../../constants/general.constants';

describe('Client Dashboard', () => {
  beforeEach(() => {
    cy.mockGraphql({
      operationName: GeneralAlias.DASHBOARD_APPOINTMENT,
      fixtureName: Fixture.APPOINTMENTS,
    });

    loginWithFixture({
      user: clientEmployeeAccount,
      role: User.EMPLOYEE,
    });
    cy.visit(ROUTES.DASHBOARD);
  });

  it('should have requested appointments and approved appointments cards', () => {
    cy.contains('Requested Appointments');
    cy.contains('Approved Appointments');
  });
});

export default {};
