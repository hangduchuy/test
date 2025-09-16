import { GeneralAlias } from '../constants/alias.constants';
import { clientSuperAccount } from '../constants/auth.constants';
import { Fixture } from '../constants/fixture.constants';
import { INVITE_ROUTE, MOCK_NEW_SIGNATORY_INVITE } from '../constants/general.constants';
import ROUTES from '../constants/routes.constants';
import { User } from '../constants/user.constants';
import CommonElements from '../pages/CommonElements';
import TransactionPage from '../pages/TransactionPage';
import { convertToAlias } from '../utils/general';
import {
  interceptGraphQLToGetAlias,
  loginWithFixture,
  mockCommonGraphql,
  mockLocationGraphql,
} from '../utils/graphql.utils';
import Operation from '../utils/operation';

const mockChatMessage = 'Testing content';

describe('should show transaction page', () => {
  beforeEach(() => {
    mockCommonGraphql();
    mockLocationGraphql();

    // const [, getUserFixture] = userFixture(User.CLIENT);
    // cy.mockGraphql({
    //   operationName: GeneralAlias.GET_USER,
    //   fixtureName: getUserFixture,
    // });

    cy.intercept('POST', INVITE_ROUTE, (req) => {
      req.reply({ statusCode: 201 });
    }).as('inviteUser');

    cy.mockGraphql({
      operationName: GeneralAlias.GET_LOGGER,
      fixtureName: Fixture.ACTIVITY_LOG_TRANSACTION,
    });

    cy.mockGraphql({
      operationName: GeneralAlias.FIND_TRANSACTIONS,
      fixtureName: Fixture.TRANSACTIONS,
    });

    cy.mockGraphql({
      operationName: Operation.transaction.findOne,
      fixtureName: Fixture.SUPER_CLIENT_TRANSACTION,
    });

    cy.mockGraphql({
      operationName: Operation.notary.find,
      fixtureName: Fixture.NOTARY_ASSIGNMENT,
    });

    cy.mockGraphql({
      operationName: Operation.appointment.find,
      fixtureName: Fixture.APPOINTMENTS,
    });

    cy.mockGraphql({
      operationName: Operation.signatoryUser.find,
      fixtureName: Fixture.SIGNATORY_USER,
    });

    loginWithFixture({
      user: clientSuperAccount,
      role: User.CLIENT,
    });
    cy.visit(ROUTES.TRANSACTIONS);

    cy.changeCurrentUrlQuery(clientSuperAccount, { onlyMine: 'true' });

    cy.wait(convertToAlias(GeneralAlias.FIND_TRANSACTIONS));

    TransactionPage.firstTransactionTableRow().click();
    cy.wait(convertToAlias(Operation.transaction.findOne));
  });

  it('should go to transaction detail on clicking a transaction from the table', () => {
    cy.url().should('contain', '/transaction/');
  });

  it('should have transaction detail tab - transaction section', () => {
    cy.changeCurrentUrlQuery(clientSuperAccount, { tab: '0' });
    cy.wait(convertToAlias(Operation.transaction.findOne));

    TransactionPage.transactionDetailTabSectionHeader(0).contains('Transaction');
    TransactionPage.transactionDetailTabSectionContent(0)
      .should('contain', 'Reference Number')
      .and('contain', 'Description')
      .and('contain', 'Transaction Type')
      .and('contain', 'Notary Price Per Appointment')
      .and('contain', 'Total Fee')
      .and('contain', 'Broker Price Per Appointment')
      .and('contain', 'Payment Status')
      .and('contain', 'Location')
      .and('contain', 'Assigned To')
      .and('contain', 'Require Scanned Electronic Delivery');
    TransactionPage.transactionDetailTabSectionHeaderButton(0).click();
    interceptGraphQLToGetAlias({ name: 'updateTransactionEntity', type: 'mutation', stub: { statusCode: 200 } });
    CommonElements.modalBody().within(() => {
      cy.checkInputLabels(['Description', 'Reference Number', 'Transaction Type']);
      CommonElements.defaultConfirmButton().click();
      cy.wait('@updateTransactionEntityMutation');
      CommonElements.defaultCancelButton().click();
    });
  });

  it('should have open appointment detail tab - appointment section', () => {
    TransactionPage.appointmentDetail().click();
    cy.get('.ant-collapse-content-box')
      .should('contain', 'Notary')
      .should('contain', 'Signatories')
      .should('contain', 'Client Fee')
      .should('contain', 'Autogenerate Return Shipping Label')
      .should('contain', 'Shipping Service Type')
      .should('contain', 'Date & Time')
      .should('contain', 'Duration')
      .should('contain', 'Linked Documents')
      .should('contain', 'Document Shipping Label');
  });

  it('should have 4 tabs ', () => {
    TransactionPage.transactionDetailTabBar()
      .should('contain', 'Details')
      .and('contain', 'Messages')
      .and('contain', 'Activity Log')
      .and('contain', 'Returned Documents');
  });

  it('should go to auto assign page on clicking search notaries and notary info viewing', () => {
    cy.wait(convertToAlias(Operation.transaction.findOne));

    TransactionPage.appointmentDetail().click();

    cy.get('.searchNotariesBtn').first().click();
    cy.url().should('contain', '/transaction/appointment/');

    cy.wait(convertToAlias(Operation.appointment.find));
    cy.wait(convertToAlias(Operation.notary.find));

    TransactionPage.firstNotaryTableRow().click();
    CommonElements.modalBody().within(() => {
      cy.get('.ant-list-header').should('contain', 'Feedback');
      cy.get('.ant-tabs-nav-list .ant-tabs-tab').eq(1).click();
      cy.get('.notaryModalTabs').should('contain', 'Commission').should('contain', 'Bond & Insurance');
    });
  });

  it('should have transaction detail tab - signatory section', () => {
    TransactionPage.transactionDetailTabSectionHeaderButton(2).click();
    CommonElements.modalBody().within(() => {
      TransactionPage.transactionSignatory().click();
      TransactionPage.transactionSignatoryCreate().click();
    });
    CommonElements.modalBody().within(() => {
      cy.checkInputLabels(['First Name', 'Last Name', 'Phone', 'Email']);
    });
  });

  it('should invite new signatory - signatory section', () => {
    TransactionPage.transactionDetailTabSectionHeaderButton(2).click();
    cy.wait(convertToAlias(Operation.signatoryUser.find));

    CommonElements.modalBody().within(() => {
      TransactionPage.transactionSignatory().click();
      TransactionPage.transactionSignatoryCreate().click();
    });

    CommonElements.modalBody().within(() => {
      cy.checkInputLabels(['First Name', 'Last Name', 'Phone', 'Email']);

      Object.keys(MOCK_NEW_SIGNATORY_INVITE).forEach((inputName, index) => {
        cy.get('.ant-collapse-content-box .input-field-container')
          .eq(index)
          .type(MOCK_NEW_SIGNATORY_INVITE[inputName as keyof typeof MOCK_NEW_SIGNATORY_INVITE]);
      });

      cy.get('.ant-collapse-content-box .confirm-button').click();
      cy.get('.signatory_list').eq(0).should('contain', 'Assign').should('contain', MOCK_NEW_SIGNATORY_INVITE.email);
    });
  });

  it('should have transaction detail tab - appointment', () => {
    TransactionPage.transactionDetailTabSectionHeaderButton(2).click();
    CommonElements.modalBody().within(() => {
      cy.checkInputLabels([
        // 'Signatories',
        // 'Description',
        'Date',
        'Time',
        'Address Line 1',
        'Address Line 2',
        'Duration',
        'Autogenerate Return Shipping Label',
        'Shipping Service Type',
        // 'Return Document Label',
        'City',
        'State',
        'Zip',
      ]);
      TransactionPage.toggleAutogenerateShippingLabel().click();
      // cy.root().should('not.contain', 'Return Document Label');
      CommonElements.defaultCancelButton().click();
    });
    interceptGraphQLToGetAlias({ name: Operation.appointment.update, type: 'mutation' });
    TransactionPage.transactionDetailTabAppointmentSectionRow(1).within(() => {
      cy.get('.edit-appointment').click();
    });
    CommonElements.modalBody().within(() => {
      CommonElements.defaultConfirmButton().click();
    });
    cy.wait(convertToAlias(Operation.appointment.update, 'Mutation'));
  });

  it('should have transaction detail tab - documents', () => {
    cy.mockGraphql({
      operationName: Operation.transaction.findOne,
      fixtureName: Fixture.SUPER_CLIENT_TRANSACTION,
      pauseAfterFirstReply: true,
    });
    cy.wait(convertToAlias(Operation.transaction.findOne));

    TransactionPage.transactionDetailTabSectionHeaderButton(3).click();
    CommonElements.modalBody().within(() => {
      cy.checkInputLabels(['Notes', 'Document Description', 'Document', 'Use Document with Appointment']);
    });
  });

  it('should have transaction detail tab - Default Return Completed Documents', () => {
    TransactionPage.transactionDetailTabSectionHeaderButton(4).click();
    CommonElements.modalBody().within(() => {
      cy.get('button').contains('Use Default Location').click();
      cy.checkInputLabels(['Address Line 1', 'Address Line 2', 'City', 'State', 'Zip']);
      interceptGraphQLToGetAlias({ name: Operation.transaction.update, type: 'mutation', stub: { statusCode: 200 } });
      CommonElements.defaultConfirmButton().click();
      cy.wait(convertToAlias(Operation.transaction.update, 'Mutation'));
    });
  });

  // Transaction Detail - Message Tab
  it('should have conversation box by appointment', () => {
    cy.changeCurrentUrlQuery(clientSuperAccount, { tab: '1' });
    TransactionPage.transactionMessageTabAppointmentRow().click();
    cy.wait(convertToAlias(GeneralAlias.GET_MESSAGES));

    interceptGraphQLToGetAlias({
      name: GeneralAlias.SEND_MESSAGE,
      type: 'mutation',
      reqPayload: { message: mockChatMessage },
      stub: { statusCode: 200 },
    });
    TransactionPage.transactionMessageTabChatInput().type(mockChatMessage);
    TransactionPage.transactionMessageTabChatInputEnterButton().click();
    cy.wait(convertToAlias(GeneralAlias.SEND_MESSAGE, 'Mutation'));
  });

  it('should have transaction and activity log data', () => {
    cy.changeCurrentUrlQuery(clientSuperAccount, { tab: '0' });
    cy.wait(convertToAlias(Operation.transaction.findOne));

    cy.changeCurrentUrlQuery(clientSuperAccount, { tab: '2' });
    cy.wait(convertToAlias(GeneralAlias.GET_LOGGER));
  });
});
