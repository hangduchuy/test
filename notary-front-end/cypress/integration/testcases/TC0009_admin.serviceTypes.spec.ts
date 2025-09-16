import { GeneralAlias } from '../constants/alias.constants';
import { adminAccount } from '../constants/auth.constants';
import { Fixture } from '../constants/fixture.constants';
import { MOCK_SERVICE_TYPE, MOCK_TRANSACTION_TYPE } from '../constants/general.constants';
import ROUTES from '../constants/routes.constants';
import { User } from '../constants/user.constants';
import CommonElements from '../pages/CommonElements';
import ServiceTypesPage from '../pages/ServiceTypesPage';
import { convertToAlias } from '../utils/general';
import { loginWithFixture } from '../utils/graphql.utils';
import Operation from '../utils/operation';

describe('should have serviceTypes', () => {
  beforeEach(() => {
    cy.mockGraphql({
      operationName: GeneralAlias.GET_SERVICE_TYPE_BY_CLIENT_COMPANY,
      fixtureName: Fixture.SERVICE_TYPES,
    });

    cy.mockGraphql({
      operationName: GeneralAlias.GET_USERS_WITH_ROLE,
      fixtureName: Fixture.CLIENTS_WITH_ROLE,
    });

    cy.mockGraphql({
      operationName: GeneralAlias.UPDATE_COMPANY,
      fixtureName: Fixture.UPDATE_COMPANY,
    });

    cy.mockGraphql({
      operationName: Operation.serviceType.update,
      fixtureName: Fixture.UPDATE_SERVICE_TYPE,
    });

    cy.mockGraphql({
      operationName: Operation.serviceType.delete,
      fixtureName: Fixture.DELETE_SERVICE_TYPE,
    });

    loginWithFixture({
      user: adminAccount,
      role: User.ADMIN,
      // pauseAfterFirstReply: true,
    });

    cy.visit(ROUTES.SERVICE_TYPES);

    cy.wait(convertToAlias(GeneralAlias.GET_SERVICE_TYPE_BY_CLIENT_COMPANY));
  });

  it('should query for serviceTypes data', () => {
    cy.contains('SERVICES');
  });

  it('should have left bar to add service or click on one to see detail', () => {
    CommonElements.customNavBar().within(() => {
      ServiceTypesPage.addServiceBtn().click();
    });
    CommonElements.modalBody().within(() => {
      cy.checkInputLabels([
        'Service name',
        'Description',
        'Client Fee - RON',
        'Client Fee - In Person',
        'Notary Surcharge',
      ]);
      cy.fastTestModalForm({
        confirmButtonClassName: '.profile-save-button',
        name: Operation.serviceType.create,
        inputs: MOCK_SERVICE_TYPE,
        fixture: Fixture.CREATE_SERVICE_TYPE,
      });
    });
    // CommonElements.modalDefaultCloseButton().click();
  });

  it('should have service type detail section on the right when click on a service type', () => {
    ServiceTypesPage.serviceTypeRow(1).within(() => {
      cy.root().click();
    });
    ServiceTypesPage.activeServiceTypeRow().should('exist');

    ServiceTypesPage.serviceTypeDetail().within(() => {
      ServiceTypesPage.serviceTypeEditBtn().click();
    });

    CommonElements.modalWrapper().within(() => {
      cy.get('.profile-save-button').click();
      cy.wait(convertToAlias(Operation.serviceType.update));
      CommonElements.modalDefaultCloseButton().click();
    });

    ServiceTypesPage.serviceTypeDeleteBtn().click();

    CommonElements.sweetAlertBody().within(() => {
      cy.get('.btn-primary').contains('Delete').click();
      cy.wait(convertToAlias(Operation.serviceType.delete));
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
        // 'Client Price - In Person',
        // 'Client Price - RON',
        'Duration - In Person (hour)',
        'Duration - RON (hour)',
      ]);

      // interceptGraphQLToGetAlias({ name: 'findServiceTransactionTypeUserEntity' });
      // interceptGraphQLToGetAlias({ name: 'findServiceTransactionTypeCompanyEntity' });
      // ServiceTypesPage.specificNotaryPricesTab().click();
      // cy.wait('@findServiceTransactionTypeUserEntityQuery');

      // ServiceTypesPage.specificCompanyPricesTab().click();
      // cy.wait('@findServiceTransactionTypeCompanyEntityQuery');

      ServiceTypesPage.generalInformationTab().click();

      cy.fastTestModalForm({
        inputs: MOCK_TRANSACTION_TYPE,
        name: Operation.transactionType.create,
        confirmButtonClassName: '.ant-btn.ant-btn-primary',
        fixture: Fixture.CREATE_TRANSACTION_TYPE,
      });

      // cy.wait(convertToAlias(Operation.transactionType.create));
    });
    // CommonElements.drawerCloseBtn().click();
  });

  // Doesn't work consistently, need to mock graphql data from the same operation name (GeneralAlias.GET_USER) but return different fixtures based on the role parameter
  // Root cause: useUserSlideInProps line 38 and 51

  // it('should assign serviceTypes to client company', () => {
  //   cy.visit(ROUTES.USERS);

  //   const [, getClientFixture] = userFixture(User.CLIENT);
  //   cy.mockGraphql({
  //     operationName: GeneralAlias.GET_USER,
  //     fixtureName: getClientFixture,
  //   });

  //   cy.mockGraphql({
  //     operationName: GeneralAlias.GET_USERS_WITH_ROLE,
  //     fixtureName: Fixture.CLIENTS_WITH_ROLE,
  //   });

  //   cy.wait(convertToAlias(GeneralAlias.GET_USERS_WITH_ROLE));

  //   // cy.fastInputToFields(
  //   //   {
  //   //     role: 'By Role: Client',
  //   //   },
  //   //   'base-head-under',
  //   // );

  //   // cy.wait(convertToAlias(GeneralAlias.GET_USERS_WITH_ROLE));

  //   CommonElements.tableRowMainContents().click();
  //   // eslint-disable-next-line cypress/no-unnecessary-waiting
  //   cy.wait(1000);

  //   CommonElements.slideInBody()
  //     .should('contain', 'General Information')
  //     .and('contain', 'Emails')
  //     .and('contain', 'Phone Numbers')
  //     .and('contain', 'Address')
  //     .and('contain', 'Service Types');
  //   cy.get('.ant-tabs-tab').eq(4).contains('Service Types').click();
  //   cy.get('.confirm-button').click();

  //   cy.wait(convertToAlias(GeneralAlias.UPDATE_COMPANY));
  // });
});
