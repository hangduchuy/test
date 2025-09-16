import { GeneralAlias } from '../constants/alias.constants';
import { notaryAccount } from '../constants/auth.constants';
import { Fixture } from '../constants/fixture.constants';
import ROUTES from '../constants/routes.constants';
import { User } from '../constants/user.constants';
import ActiveAppointmentPage from '../pages/ActiveAppointmentPage';
import CommonElements from '../pages/CommonElements';
import TransactionPage from '../pages/TransactionPage';
import { convertToAlias, userFixture } from '../utils/general';
import { interceptGraphQLToGetAlias, loginWithFixture, mockCommonGraphql } from '../utils/graphql.utils';
import Operation from '../utils/operation';

describe('should have Active Appointment page', () => {
  beforeEach(() => {
    loginWithFixture({
      user: notaryAccount,
      role: User.NOTARY,
    });

    mockCommonGraphql();

    cy.mockGraphql({
      operationName: Operation.appointment.find,
      fixtureName: Fixture.NOTARY_APPOINTMENTS,
    });
  });

  it('should have active appointment page', () => {
    cy.visit(ROUTES.ACTIVE_APPOINTMENTS);
    cy.wait(convertToAlias(Operation.appointment.find));
  });

  it('should have overdue appointment page', () => {
    cy.visit(ROUTES.OVERDUE_APPOINTMENTS);
    cy.wait(convertToAlias(Operation.appointment.find));
  });

  it('should have appointment detail - appointment section', () => {
    const [, getNotaryFixture] = userFixture(User.NOTARY);
    cy.mockGraphql({
      operationName: GeneralAlias.GET_USER,
      fixtureName: getNotaryFixture,
    });

    cy.changeCurrentUrlQuery(notaryAccount, { tab: '0' });
    cy.wait(convertToAlias(Operation.appointment.find));

    ActiveAppointmentPage.appointmentCard().click();
    CommonElements.modalBody().within(() => {
      cy.get('.ant-tabs-content')
        .should('contain', 'Client Pay To Notary')
        .should('contain', 'Notarizeme Surcharge')
        .should('contain', 'Description')
        .should('contain', 'Total Earnings')
        .should('contain', 'Date & Time')
        .should('contain', 'Duration')
        .should('contain', 'Address')
        .should('contain', 'Linked Documents')
        .should('contain', 'Signatories')
        .should('contain', 'Assigners');
    });
  });

  it('should have conversation box by appointment', () => {
    cy.changeCurrentUrlQuery(notaryAccount, { tab: '1' });
    cy.wait(convertToAlias(Operation.appointment.find));

    ActiveAppointmentPage.contactLabelButton().click();
    cy.wait(convertToAlias(GeneralAlias.GET_MESSAGES));

    const mockChatMessage = 'Hi from notary';

    interceptGraphQLToGetAlias({
      name: GeneralAlias.SEND_MESSAGE,
      type: 'mutation',
      reqPayload: { message: mockChatMessage },
      stub: { statusCode: 200 },
    });
    TransactionPage.transactionMessageTabChatInput().type(mockChatMessage);
    TransactionPage.transactionMessageTabChatInputEnterButton().click();
  });
});
