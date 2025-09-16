import { GeneralAlias } from '../constants/alias.constants';
import { signatoryAccount } from '../constants/auth.constants';
import { Fixture } from '../constants/fixture.constants';
import ROUTES from '../constants/routes.constants';
import { User } from '../constants/user.constants';
import ActiveAppointmentPage from '../pages/ActiveAppointmentPage';
import CommonElements from '../pages/CommonElements';
import TransactionPage from '../pages/TransactionPage';
import { convertToAlias } from '../utils/general';
import { interceptGraphQLToGetAlias, loginWithFixture, mockCommonGraphql } from '../utils/graphql.utils';
import Operation from '../utils/operation';

const mockChatMessage = 'Testing content';

describe('should show active appointment page', () => {
  beforeEach(() => {
    mockCommonGraphql();

    cy.mockGraphql({
      operationName: Operation.appointment.find,
      fixtureName: Fixture.SIGNATORY_APPOINTMENTS,
      // pauseAfterFirstReply: true,
    });

    interceptGraphQLToGetAlias({
      name: GeneralAlias.SEND_MESSAGE,
      type: 'mutation',
      reqPayload: { message: mockChatMessage },
      stub: { fixture: Fixture.SEND_MESSAGE },
    });

    cy.mockGraphql({
      operationName: Operation.signatoryUser.find,
      fixtureName: Fixture.SIGNATORY_USER,
    });

    loginWithFixture({
      user: signatoryAccount,
      role: User.SIGNATORY,
    });

    cy.visit(ROUTES.ACTIVE_APPOINTMENTS);
    cy.changeCurrentUrlQuery(signatoryAccount, { onlyMine: 'true' });

    cy.wait(convertToAlias(Operation.appointment.find));
  });

  it('should go to active appointment on sign in', () => {
    cy.url().should('contain', ROUTES.ACTIVE_APPOINTMENTS);
  });

  it('should have 3 tabs ', () => {
    ActiveAppointmentPage.appointmentTab()
      .should('contain', 'Today')
      .and('contain', 'Future')
      .and('contain', 'Not Mailed');
  });

  it('should have appointment detail - appointment section', () => {
    cy.changeCurrentUrlQuery(signatoryAccount, { tab: '0' });
    cy.mockGraphql({
      operationName: Operation.appointment.find,
      fixtureName: Fixture.APPOINTMENTS,
      pauseAfterFirstReply: true,
    });
    cy.wait(convertToAlias(Operation.appointment.find));

    ActiveAppointmentPage.appointmentCard().click();
    CommonElements.modalBody().within(() => {
      cy.get('.ant-tabs-content')
        .should('contain', 'Client Pay To Notary')
        .should('contain', 'Notarizeme Charge')
        .should('contain', 'Description')
        .should('contain', 'Payout')
        .should('contain', 'Date & Time')
        .should('contain', 'Duration')
        .should('contain', 'Address')
        .should('contain', 'Signatories')
        .should('contain', 'Notary');
    });
  });

  it('should have signatory tab - signatory section', () => {
    ActiveAppointmentPage.appointmentSectionHeaderButton().click();
    CommonElements.modalBody().within(() => {
      TransactionPage.transactionSignatory().click();
      TransactionPage.transactionSignatoryCreate().click();
    });
    CommonElements.modalBody().within(() => {
      cy.checkInputLabels(['First Name', 'Last Name', 'Phone', 'Email']);
    });
  });

  it('should assign himself as a signatory in the appointment - signatory section', () => {
    cy.wait(convertToAlias(Operation.signatoryUser.find));

    ActiveAppointmentPage.appointmentSectionHeaderButton().click();
    CommonElements.modalBody().within(() => {
      TransactionPage.transactionSignatory().click();
      TransactionPage.transactionSignatoryCreate().click();
    });

    cy.wait(convertToAlias(Operation.signatoryUser.find));

    CommonElements.modalBody().within(() => {
      cy.checkInputLabels(['First Name', 'Last Name', 'Phone', 'Email']);
      cy.get('.signatory_list').eq(0).should('contain', 'Used').should('contain', signatoryAccount.email);
    });
  });

  it('should have appointment detail tab - appointment', () => {
    ActiveAppointmentPage.appointmentSectionHeaderButton().click();
    CommonElements.modalBody().within(() => {
      cy.checkInputLabels([
        'Transaction Type',
        'Date',
        'Time',
        'Address Line 1',
        'Address Line 2',
        'Duration',
        'City',
        'State',
        'Zip',
        // 'Broker Price per Appointment:',
        // 'Notary Price per Appointment:',
      ]);
      CommonElements.defaultCancelButton().click();
    });
    interceptGraphQLToGetAlias({
      name: Operation.appointment.update,
      alias: Operation.appointment.update,
      type: 'mutation',
      stub: { statusCode: 200 },
    });
    ActiveAppointmentPage.appointmentSection().within(() => {
      ActiveAppointmentPage.editAppointmentButton().click();
    });
    CommonElements.modalBody().within(() => {
      CommonElements.defaultConfirmButton().click();
    });
    cy.wait(convertToAlias(Operation.appointment.update));
  });

  it('should have conversation box by appointment', () => {
    cy.changeCurrentUrlQuery(signatoryAccount, { tab: '1' });
    cy.mockGraphql({
      operationName: Operation.appointment.find,
      fixtureName: Fixture.SIGNATORY_APPOINTMENTS,
      pauseAfterFirstReply: true,
    });

    cy.wait(convertToAlias(Operation.appointment.find));

    ActiveAppointmentPage.contactLabelButton().click();
    cy.mockGraphql({
      operationName: GeneralAlias.GET_MESSAGES,
      fixtureName: Fixture.MESSAGES,
      pauseAfterFirstReply: true,
    });

    cy.wait(convertToAlias(Operation.appointment.find));

    TransactionPage.transactionMessageTabChatInput().type(mockChatMessage);
    TransactionPage.transactionMessageTabChatInputEnterButton().click();
  });
});
