import { GeneralAlias } from '../constants/alias.constants';
import { adminAccount } from '../constants/auth.constants';
import { Fixture } from '../constants/fixture.constants';
import ROUTES from '../constants/routes.constants';
import { User } from '../constants/user.constants';
import { convertToAlias } from '../utils/general';
import { loginWithFixture } from '../utils/graphql.utils';

describe('Admin Dashboard', () => {
  beforeEach(() => {
    cy.mockGraphql({
      operationName: GeneralAlias.DASHBOARD_USER,
      fixtureName: Fixture.DASHBOARD_USER,
    });

    loginWithFixture({
      user: adminAccount,
      role: User.ADMIN,
    });
  });

  it('should have unverified notaries and transactions without notary cards', () => {
    cy.contains('Unverified Notaries');
    cy.contains('Transactions Without Notary');
  });

  it('should query for dashboard data', () => {
    cy.wait(convertToAlias(GeneralAlias.DASHBOARD_USER));
  });

  it('should visit users page with query role notary', () => {
    cy.get('.ant-card-body').contains('Unverified Notaries').parent().click();
    cy.location().should((loc) => {
      if (loc) {
        expect(loc.href).to.include(ROUTES.USERS);
        expect(loc.search).to.include('role=NOTARY').to.include('isVerified=false');
      }
    });
  });

  it('should visit transactions page with query withoutNotary', () => {
    cy.get('.ant-card-body').contains('Transactions Without Notary').parent().click();
    cy.location().should((loc) => {
      if (loc) {
        expect(loc.href).to.include(ROUTES.TRANSACTIONS);
        expect(loc.search).to.include('withoutNotary=true');
      }
    });
  });
});

export default {};
