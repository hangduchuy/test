import { clientSuperAccount } from '../constants/auth.constants';
import { Fixture } from '../constants/fixture.constants';
import { User } from '../constants/user.constants';
import CommonElements from '../pages/CommonElements';
import SingleTransaction from '../pages/SingleTransaction';
import TransactionPage from '../pages/TransactionPage';
import { convertToAlias } from '../utils/general';
import { loginWithFixture, mockCommonGraphql, mockLocationGraphql } from '../utils/graphql.utils';
import Operation from '../utils/operation';

describe('Rate notary after job', () => {
  beforeEach(() => {
    mockCommonGraphql();
    mockLocationGraphql();

    cy.mockGraphql({
      operationName: Operation.transaction.findOne,
      fixtureName: Fixture.TRANSACTION,
    });

    loginWithFixture({
      user: clientSuperAccount,
      role: User.CLIENT,
    });

    cy.fixture(Fixture.TRANSACTION).then((response) => {
      cy.visit(`/transaction/${response.data.findOneTransactionEntity.id}`);
    });

    cy.wait(convertToAlias(Operation.transaction.findOne));
    SingleTransaction.appointmentItem().contains('COMPLETED').click();
  });

  it('should have rate button', () => {
    TransactionPage.rateBtn().should('exist');
  });

  it('should have star and experience to rate', () => {
    TransactionPage.rateBtn().first().click();
    CommonElements.modalWrapper().within(() => {
      cy.get('.user-full-name').should('exist');
      cy.get('.ant-rate').should('exist');
      cy.get('.rating-experience').should('exist');
    });
  });

  it('should validate rating modal', () => {
    TransactionPage.rateBtn().first().click();

    CommonElements.modalWrapper().within(() => {
      cy.contains('Rate & Review');
      cy.get('.ant-btn').click();
    });
    CommonElements.errorNotification().should('exist');

    CommonElements.modalDefaultCloseButton().click();
    CommonElements.modalWrapper().should('not.exist');
  });
});
