import { GeneralAlias } from '../constants/alias.constants';
import { signatoryAccount } from '../constants/auth.constants';
import { Fixture } from '../constants/fixture.constants';
import ROUTES from '../constants/routes.constants';
import { User } from '../constants/user.constants';
import CommonElements from '../pages/CommonElements';
import { convertToAlias } from '../utils/general';
import { loginWithFixture, mockLocationGraphql } from '../utils/graphql.utils';
import Operation from '../utils/operation';

describe('Rate notary after job', () => {
  before(() => {
    mockLocationGraphql();

    cy.mockGraphql({
      operationName: Operation.appointment.find,
      fixtureName: Fixture.NOTARY_APPOINTMENTS,
    });
    cy.mockGraphql({
      operationName: GeneralAlias.NOTIFICATION,
      fixtureName: Fixture.NOTIFICATION,
    });

    cy.mockGraphql({
      operationName: Operation.transactionType.find,
      fixtureName: Fixture.CHAT,
    });

    cy.mockGraphql({
      operationName: GeneralAlias.GET_SERVICE_TYPE_BY_CLIENT_COMPANY,
      fixtureName: Fixture.SERVICE_TYPES,
    });

    cy.mockGraphql({
      operationName: GeneralAlias.CHAT_ROOM,
      fixtureName: Fixture.CHAT,
    });

    loginWithFixture({
      user: signatoryAccount,
      role: User.SIGNATORY,
    });

    cy.visit(ROUTES.OVERDUE_APPOINTMENTS);

    cy.wait(convertToAlias(Operation.appointment.find));
  });

  it('should have rate button', () => {
    cy.get('.rate-btn').should('exist');
  });

  it('should have star and experience to rate', () => {
    cy.get('.rate-btn').first().click();
    CommonElements.modalWrapper().within(() => {
      cy.get('.user-full-name').should('exist');
      cy.get('.ant-rate').should('exist');
      cy.get('.rating-experience').should('exist');
    });
  });

  it('should validate rating modal', () => {
    CommonElements.modalWrapper().within(() => {
      cy.contains('Rate & Review');
      cy.get('.ant-btn').click();
    });
    cy.get('.ant-notification-notice-icon-error').should('exist');
    CommonElements.modalDefaultCloseButton().click();
    CommonElements.modalWrapper().should('not.be.visible');
  });
});
