import { GeneralAlias } from '../constants/alias.constants';
import { clientSuperAccount } from '../constants/auth.constants';
import { Fixture } from '../constants/fixture.constants';
import { MOCK_TRANSACTION_TYPE } from '../constants/general.constants';
import ROUTES from '../constants/routes.constants';
import { User } from '../constants/user.constants';
import CommonElements from '../pages/CommonElements';
import ServiceTypesPage from '../pages/ServiceTypesPage';
import { convertToAlias } from '../utils/general';
import { loginWithFixture, mockLocationGraphql } from '../utils/graphql.utils';

describe('should have assigned serviceTypes from sysAdmin', () => {
  beforeEach(() => {
    cy.mockGraphql({
      operationName: GeneralAlias.GET_SERVICE_TYPE_BY_CLIENT_COMPANY,
      fixtureName: Fixture.SERVICE_TYPES,
    });

    loginWithFixture({
      user: clientSuperAccount,
      role: User.CLIENT,
    });
    cy.visit(ROUTES.SERVICE_TYPES);
    mockLocationGraphql();
    cy.wait(convertToAlias(GeneralAlias.GET_SERVICE_TYPE_BY_CLIENT_COMPANY));
  });

  it('should query for serviceTypes data', () => {
    cy.contains('SERVICES');
  });

  it('should not contain the ability to add, edit, delete services', () => {
    CommonElements.customNavBar().within(() => {
      cy.root().should('not.contain', '+ Add Service');
      cy.root().should('not.contain', 'Edit');
      cy.root().should('not.contain', 'Delete');
    });
  });

  it('should have service type price detail section on the top', () => {
    ServiceTypesPage.serviceTypeRow(1).within(() => {
      cy.root().click();
    });
    ServiceTypesPage.activeServiceTypeRow().should('exist');

    ServiceTypesPage.serviceTypePriceDetail().within(() => {
      cy.root().should('contain', 'Client Fee - RON');
      cy.root().should('contain', 'Client Fee - In Person');
      cy.root().should('contain', 'Notary Surcharge');
    });
  });

  it('should have transaction type related elements', () => {
    ServiceTypesPage.transactionTypeCreateBtn().click();
    CommonElements.drawerBody().within(() => {
      cy.checkInputLabels([
        'Type',
        'Description',
        'Notary Price - In Person',
        'Notary Price - RON',
        'Duration - In Person (hour)',
        'Duration - RON (hour)',
      ]);

      ServiceTypesPage.generalInformationTab().click();

      cy.fastTestModalForm({
        inputs: MOCK_TRANSACTION_TYPE,
        fixture: Fixture.SERVICE_TYPES,
        name: GeneralAlias.CREATE_TRANSACTION_TYPE,
        type: 'mutation',
        confirmButtonClassName: '.ant-btn.ant-btn-primary',
        stub: {},
      });
    });
    // CommonElements.drawerCloseBtn().click();
  });
});
