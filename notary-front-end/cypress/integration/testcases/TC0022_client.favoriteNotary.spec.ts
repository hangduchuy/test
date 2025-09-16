import { GeneralAlias } from '../constants/alias.constants';
import { clientSuperAccount } from '../constants/auth.constants';
import { Fixture } from '../constants/fixture.constants';
import { User } from '../constants/user.constants';
import CommonElements from '../pages/CommonElements';
import SingleTransaction from '../pages/SingleTransaction';
import { convertToAlias } from '../utils/general';
import { loginWithFixture, mockLocationGraphql } from '../utils/graphql.utils';
import Operation from '../utils/operation';

describe('Favor Notary', () => {
  beforeEach(() => {
    mockLocationGraphql();

    cy.mockGraphql({
      operationName: Operation.transaction.findOne,
      fixtureName: Fixture.TRANSACTION,
    });

    cy.mockGraphql({
      operationName: GeneralAlias.FIND_FAVORITE_USERS,
      fixtureName: Fixture.FAVORED_NOTARY,
    });

    cy.mockGraphql({
      operationName: 'favorsPartner',
      fixtureName: 'userFavorite/favorsPartner',
    });

    cy.mockGraphql({
      operationName: 'cancelFavorsPartner',
      fixtureName: 'userFavorite/cancelFavorsPartner',
    });

    loginWithFixture({
      user: clientSuperAccount,
      role: User.CLIENT,
    });

    cy.fixture(Fixture.TRANSACTION).then((response) => {
      cy.visit(`/transaction/${response.data.findOneTransactionEntity.id}`);
    });

    cy.wait(convertToAlias(Operation.transaction.findOne));
    SingleTransaction.appointmentItem().eq(2).click();
  });

  it('should have favorite button', () => {
    SingleTransaction.appointmentItem()
      .eq(2)
      .within(() => {
        CommonElements.favoriteUserIcon().should('exist');
      });
  });

  it('should show favorite icon when favorite notary', () => {
    SingleTransaction.appointmentItem()
      .eq(2)
      .within(() => {
        CommonElements.favoriteUserIcon().click();
        cy.wait(convertToAlias(GeneralAlias.FIND_FAVORITE_USERS));
        cy.get('.favorite-icon').should('exist');
      });
  });

  it('should show unfavorite icon when disfavor notary', () => {
    SingleTransaction.appointmentItem()
      .eq(2)
      .within(() => {
        cy.mockGraphql({
          operationName: GeneralAlias.FIND_FAVORITE_USERS,
          fixtureName: Fixture.DISFAVOR_NOTARY,
        });
        cy.wait(convertToAlias(GeneralAlias.FIND_FAVORITE_USERS));
        cy.get('.unfavorite-icon').should('exist');
      });
  });

  it('should show favorite list modal', () => {
    CommonElements.layoutHeader().within(() => {
      cy.get('.favorite-list').should('exist').click();
    });
    cy.contains('Favorite Notary List');

    CommonElements.modalDefaultCloseButton().click();
    CommonElements.modalWrapper().should('not.be.visible');
  });
});
