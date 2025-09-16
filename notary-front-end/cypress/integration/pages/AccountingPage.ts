export default class AccountingPage {
  static summaryBox = () => cy.get('.summary-box');

  static companySummaryBox = () => AccountingPage.summaryBox().contains('Receivable from Clients');

  static notarySummaryBox = () => AccountingPage.summaryBox().contains('Payable to Notaries');

  static accountingDetailSummaryHeader = () => cy.get('.header-section.user-summary');
}
