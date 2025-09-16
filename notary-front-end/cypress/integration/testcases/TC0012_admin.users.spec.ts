import { GeneralAlias } from '../constants/alias.constants';
import { adminAccount } from '../constants/auth.constants';
import { Fixture } from '../constants/fixture.constants';
import {
  INVITE_ROUTE,
  MOCK_USER_FORM_ADMIN_ROLE,
  MOCK_USER_FORM_CLIENT_ROLE,
  MOCK_USER_FORM_NOTARY_ROLE,
} from '../constants/general.constants';
import ROUTES from '../constants/routes.constants';
import { User } from '../constants/user.constants';
import CommonElements from '../pages/CommonElements';
import UsersPage from '../pages/UsersPage';
import { convertToAlias, userFixture } from '../utils/general';
import { loginWithFixture, mockCommonGraphql } from '../utils/graphql.utils';

describe('should have users page', () => {
  beforeEach(() => {
    mockCommonGraphql();

    cy.intercept('POST', INVITE_ROUTE, (req) => {
      req.reply({ statusCode: 200 });
    }).as('inviteUser');

    cy.mockGraphql({
      operationName: GeneralAlias.GET_USERS_WITH_ROLE,
      fixtureName: Fixture.CLIENTS_WITH_ROLE,
    });

    cy.mockGraphql({
      operationName: GeneralAlias.FIND_SERVICE_TYPES,
      fixtureName: Fixture.FIND_SERVICE_TYPES,
    });

    loginWithFixture({
      user: adminAccount,
      role: User.ADMIN,
    });

    cy.visit(ROUTES.USERS);
  });

  it('should query for users', () => {
    cy.wait(convertToAlias(GeneralAlias.GET_USERS_WITH_ROLE));
  });

  it('should have create user modal', () => {
    cy.wait(convertToAlias(GeneralAlias.GET_USERS_WITH_ROLE));
    UsersPage.createUserButton().click();
    cy.wait(convertToAlias(GeneralAlias.FIND_SERVICE_TYPES));

    CommonElements.modalBody().within(() => {
      cy.checkInputLabels(['Email', 'Role']);
    });
    cy.fastInputToFields(MOCK_USER_FORM_ADMIN_ROLE, 'ant-modal-body');
    cy.fastInputToFields({ email: '' });
    cy.fastInputToFields(MOCK_USER_FORM_NOTARY_ROLE, 'ant-modal-body');
    cy.fastInputToFields({ email: '' });
    cy.fastInputToFields(MOCK_USER_FORM_CLIENT_ROLE, 'ant-modal-body');

    CommonElements.modalBody().within(() => {
      cy.get('button').contains('Invite user').click();
    });
    cy.wait('@inviteUser');
  });

  it('should show user detail when click on a user row', () => {
    cy.wait(convertToAlias(GeneralAlias.GET_USERS_WITH_ROLE));
    cy.mockGraphql({
      operationName: GeneralAlias.FIND_SERVICE_TYPES,
      fixtureName: Fixture.FIND_SERVICE_TYPES,
    });
    // Client user

    const [, getUserFixture] = userFixture(User.CLIENT);
    cy.mockGraphql({
      operationName: GeneralAlias.GET_USER,
      fixtureName: getUserFixture,
    });
    cy.fastInputToFields(
      {
        role: 'By Role: Client',
      },
      'base-head-under',
    );
    CommonElements.tableRowMainContents().click();

    CommonElements.slideInBody()
      .should('contain', 'General Information')
      .and('contain', 'Emails')
      .and('contain', 'Phone Numbers')
      .and('contain', 'Address')
      .and('contain', 'Service Types');
    CommonElements.slideInCloseBtn().click();

    // Notary user
    const [, getNotaryFixture] = userFixture(User.NOTARY);
    cy.mockGraphql({
      operationName: GeneralAlias.GET_USER,
      fixtureName: getNotaryFixture,
    });
    cy.mockGraphql({
      operationName: GeneralAlias.GET_USERS_WITH_ROLE,
      fixtureName: Fixture.NOTARIES_WITH_ROLE,
    });
    cy.fastInputToFields(
      {
        role: 'By Role: Notary',
      },
      'base-head-under',
    );

    CommonElements.tableRowMainContents().click();

    CommonElements.slideInBody()
      .should('contain', 'General Information')
      .and('contain', 'Emails')
      .and('contain', 'Phone Numbers')
      .and('contain', 'Address')
      .and('contain', 'Document Settings')
      .and('contain', 'Payment')
      .and('contain', 'Availability')
      .and('contain', 'Notary Commissions')
      .and('contain', 'Bond & Insurance');
    // Admin user
    // CommonElements.slideInCloseBtn().click();
    const [, getAdminFixture] = userFixture(User.ADMIN);
    cy.mockGraphql({
      operationName: GeneralAlias.GET_USER,
      fixtureName: getAdminFixture,
    });
    cy.mockGraphql({
      operationName: GeneralAlias.GET_USERS_WITH_ROLE,
      fixtureName: Fixture.ADMINS_WITH_ROLE,
    });
    cy.fastInputToFields(
      {
        role: 'By Role: Admin',
      },
      'base-head-under',
    );

    cy.wait(convertToAlias(GeneralAlias.GET_USERS_WITH_ROLE));

    CommonElements.tableRowMainContents().click();
    CommonElements.slideInBody()
      .should('contain', 'General Information')
      .and('contain', 'Emails')
      .and('contain', 'Phone Numbers')
      .and('contain', 'Address');
    // UsersPage.disableUserButton().click();
    // CommonElements.sweetAlertBody()
    //   .should('exist')
    //   .within(() => {
    //     interceptGraphQLToGetAlias({ name: 'updateUser', type: 'mutation', stub: { statusCode: 200 } });
    //     cy.get('.btn').contains('Confirm').click();
    //     cy.wait('@updateUserMutation');
    //   });
  });
});
