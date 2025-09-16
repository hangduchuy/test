import { clientSuperAccount } from '../constants/auth.constants';
import { Fixture } from '../constants/fixture.constants';
import { User } from '../constants/user.constants';
import AutoAssignNotaryPage from '../pages/AutoAssignNotaryPage';
import CommonElements from '../pages/CommonElements';
import SingleTransaction from '../pages/SingleTransaction';
import { convertToAlias } from '../utils/general';
import {
  interceptGraphQLToGetAlias,
  loginWithFixture,
  mockCommonGraphql,
  mockLocationGraphql,
} from '../utils/graphql.utils';
import Operation from '../utils/operation';

describe('Auto Assign Page', () => {
  beforeEach(() => {
    cy.mockGraphql({
      operationName: Operation.transaction.findOne,
      fixtureName: Fixture.TRANSACTION,
    });

    cy.mockGraphql({
      operationName: Operation.appointment.find,
      fixtureName: Fixture.APPOINTMENTS,
    });

    loginWithFixture({
      user: clientSuperAccount,
      role: User.CLIENT,
    });
    mockLocationGraphql();
    mockCommonGraphql();

    cy.fixture(Fixture.TRANSACTION).then((response) => {
      cy.visit(`/transaction/${response.data.findOneTransactionEntity.id}`);
    });

    cy.wait(convertToAlias(Operation.transaction.findOne));
    SingleTransaction.appointmentItem()
      .eq(1)
      .within(() => {
        SingleTransaction.searchNotariesButton().should('exist').click();
      });
    cy.wait(convertToAlias(Operation.appointment.find));
  });

  it('should have search notaries button', () => {
    cy.url().should('contain', '/transaction/appointment/');
  });

  it('should have Appointment tabs', () => {
    CommonElements.customTabBar()
      .should('contain', 'Signatories')
      .and('contain', 'Date & Time')
      .and('contain', 'Duration')
      .and('contain', 'Address')
      .and('contain', 'Shipping Service Type')
      .and('contain', 'Autogenerate Return Shipping Label')
      .and('contain', 'Linked Documents')
      .and('contain', 'Document Shipping Label');
  });

  it('should have Service Free', () => {
    CommonElements.customTabBodyHeader()
      .should('contain', 'Broker Price')
      .and('contain', 'Notary Price')
      .and('contain', 'Total Price');
  });

  it('should have Notary Table', () => {
    cy.get('input[type="search"]').should('exist');
    CommonElements.customTabBodyContent()
      .should('contain', 'Full Name')
      .and('contain', 'Email')
      .and('contain', 'Phone')
      .and('contain', 'Favorite')
      .and('contain', 'Rating')
      .and('contain', 'Distance')
      .and('contain', 'Availability');
  });

  it('should have Automate Assign Button', () => {
    AutoAssignNotaryPage.automateAssignButton()
      .should('exist')
      .within(() => {
        cy.contains('Automate Assign');
      });
  });

  it('should auto assign when trigger', () => {
    interceptGraphQLToGetAlias({
      name: Operation.appointment.update,
      type: 'mutation',
      stub: { fixture: Fixture.UPDATE_APPOINTMENT },
    });

    AutoAssignNotaryPage.automateAssignButton().should('exist').click();
    cy.wait(convertToAlias(Operation.appointment.update, 'Mutation'));
  });
});
