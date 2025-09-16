import { GeneralAlias } from '../constants/alias.constants';
import { adminAccount } from '../constants/auth.constants';
import { Fixture } from '../constants/fixture.constants';
import { User } from '../constants/user.constants';
import AccountingPage from '../pages/AccountingPage';
import CommonElements from '../pages/CommonElements';
import { convertToAlias } from '../utils/general';
import { loginWithFixture, mockCommonGraphql } from '../utils/graphql.utils';
import Operation from '../utils/operation';

describe('should have accounting page', () => {
  beforeEach(() => {
    mockCommonGraphql();
    cy.mockGraphql({
      operationName: GeneralAlias.GET_SUMMARY_PRICE,
      fixtureName: Fixture.SUMMARY_PRICE,
    });
    cy.mockGraphql({
      operationName: GeneralAlias.GET_COMPANIES,
      fixtureName: Fixture.COMPANIES,
    });
    cy.mockGraphql({
      operationName: GeneralAlias.GET_INVOICES,
      fixtureName: Fixture.INVOICES,
    });

    cy.mockGraphql({
      operationName: GeneralAlias.GET_USERS,
      fixtureName: Fixture.NOTARY_INVOICES,
    });

    cy.mockGraphql({
      operationName: Operation.invoice.find,
      fixtureName: Fixture.INVOICES,
    });

    loginWithFixture({
      user: adminAccount,
      role: User.ADMIN,
    });

    cy.visit('accounting');
  });

  it('should query for accounting data', () => {
    cy.wait(convertToAlias(GeneralAlias.GET_COMPANIES));
    cy.wait(convertToAlias(GeneralAlias.GET_SUMMARY_PRICE));
  });

  it('should have accountings summary data', () => {
    AccountingPage.notarySummaryBox().should('exist');
    AccountingPage.companySummaryBox().should('exist');
  });

  it('should go to accounting details on clicking a notary or company', () => {
    AccountingPage.companySummaryBox().click();
    CommonElements.tableRowMainContents().click();
    cy.url().should('contain', '/accounting/company');
    cy.wait(convertToAlias(GeneralAlias.GET_INVOICES));
    // click an invoice to show the detail
    CommonElements.tableRowMainContents().click();
    CommonElements.modalBody().should('exist');
    CommonElements.modalDefaultCloseButton().click();
    AccountingPage.accountingDetailSummaryHeader().within(() => {
      cy.get('.icon-arrow-left').click();
    });
    cy.url().should('contain', 'accounting');
    AccountingPage.notarySummaryBox().click();

    CommonElements.tableRowMainContents().click();
    cy.url().should('contain', '/accounting/notary');
    cy.wait(convertToAlias(Operation.invoice.find));
  });
});
