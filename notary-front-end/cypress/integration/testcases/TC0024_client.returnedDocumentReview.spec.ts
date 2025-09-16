import { GeneralAlias } from '../constants/alias.constants';
import { clientSuperAccount } from '../constants/auth.constants';
import { Fixture } from '../constants/fixture.constants';
import { User } from '../constants/user.constants';
import CommonElements from '../pages/CommonElements';
import SingleTransaction from '../pages/SingleTransaction';
import { convertToAlias } from '../utils/general';
import { loginWithFixture, mockLocationGraphql } from '../utils/graphql.utils';
import Operation from '../utils/operation';

describe('Returned Document Review', () => {
  before(() => {
    mockLocationGraphql();

    cy.mockGraphql({
      operationName: Operation.transaction.findOne,
      fixtureName: Fixture.TRANSACTION,
    });

    cy.mockGraphql({
      operationName: GeneralAlias.GET_RETURNED_DOCUMENT,
      fixtureName: Fixture.RETURNED_DOCUMENT,
    });

    loginWithFixture({
      user: clientSuperAccount,
      role: User.CLIENT,
    });

    cy.fixture(Fixture.TRANSACTION).then((response) => {
      cy.visit(`/transaction/${response.data.findOneTransactionEntity.id}`);
    });

    cy.wait(convertToAlias(Operation.transaction.findOne));
    SingleTransaction.returnDocumentTab().should('exist').click();

    cy.wait(convertToAlias(GeneralAlias.GET_RETURNED_DOCUMENT));
  });

  it('should have returned document row', () => {
    CommonElements.tableBody().within(() => {
      cy.get('tr').should('have.attr', 'data-row-key');
    });
    cy.get('.ant-table-thead')
      .should('contain', 'File')
      .and('contain', 'Uploaded at')
      .and('contain', 'Type')
      .and('contain', 'Size')
      .and('contain', 'Status updated at')
      .and('contain', 'Version')
      .and('contain', 'Status')
      .and('contain', 'Action');
  });

  it('should show returned document detail modal', () => {
    CommonElements.tableBody().within(() => {
      cy.get('td').eq(0).should('exist').find('img').click();
    });
    CommonElements.modalWrapper()
      .should('exist')
      .within(() => {
        cy.get('.ant-modal-title')
          .invoke('text')
          .then((text) => {
            expect(text).to.match(/^Appointment*\w+.*$/);
          });
      });
    CommonElements.modalDefaultCloseButton().click();
    CommonElements.modalWrapper().should('not.exist');
  });
});
