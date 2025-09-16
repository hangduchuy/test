import { GeneralAlias } from '../constants/alias.constants';
import { clientEmployeeAccount } from '../constants/auth.constants';
import { Fixture } from '../constants/fixture.constants';
import ROUTES from '../constants/routes.constants';
import { User } from '../constants/user.constants';
import CommonElements from '../pages/CommonElements';
import TransactionPage from '../pages/TransactionPage';
import { userFixture } from '../utils/general';
import { loginWithFixture, mockCommonGraphql } from '../utils/graphql.utils';
import Operation from '../utils/operation';

describe('Client Transaction', () => {
  before(() => {
    cy.mockGraphql({
      operationName: GeneralAlias.TRANSACTIONS,
      fixtureName: Fixture.TRANSACTIONS,
    });
    const [, getUserFixture] = userFixture(User.EMPLOYEE);
    cy.mockGraphql({
      operationName: Operation.user.findOne,
      fixtureName: getUserFixture,
    });

    mockCommonGraphql();

    cy.mockGraphql({
      operationName: GeneralAlias.CLIENT_DASHBOARD,
      fixtureName: Fixture.APPOINTMENTS,
    });

    loginWithFixture({
      user: clientEmployeeAccount,
      role: User.EMPLOYEE,
    });

    cy.visit(ROUTES.TRANSACTIONS);
  });

  // it('should get transaction list', () => {
  //   interceptGraphQLToGetAlias({
  //     name: 'findTransactions',
  //   });
  //   // const transactionOperation = CommonOperationName(EntityName.TRANSACTION).find;
  //   cy.visit(ROUTES.TRANSACTIONS);
  //   // cy.mockGraphql({
  //   //   operationName: 'findTransactions',
  //   //   fixtureName: Fixture.TRANSACTION,
  //   // });
  //   cy.wait(convertToAlias('findTransactions'));
  // });
  it('should show Add Transaction form modal and form buttons should work', () => {
    TransactionPage.headerCreateTransactionButton().should('be.visible').should('exist').click();

    cy.mockGraphql({
      operationName: GeneralAlias.SERVICE_TYPE_BY_CLIENT_COMPANY,
      fixtureName: Fixture.SERVICE_TYPES,
    });
    CommonElements.modalWrapper()
      .should('exist')
      .within(() => {
        cy.contains('Create Transaction');
        cy.get('.confirm-button').click();
        cy.get('.input-error').should('exist');
        cy.get('.cancel-button').click();
      });
    CommonElements.modalWrapper().should('not.exist');
  });
  it('should show assign client modal', () => {
    TransactionPage.firstTransactionTableRow()
      .should('exist')
      .within(() => {
        TransactionPage.assignClientButton().should('exist').click();
      });
    cy.mockGraphql({
      operationName: GeneralAlias.TRANSACTION_ASSIGNERS,
      fixtureName: Fixture.USERS,
    });
    CommonElements.modalWrapper()
      .should('exist')
      .within(() => {
        cy.contains('Assign Transaction');
        CommonElements.modalDefaultCloseButton().click();
      });
  });
});
