export default class ServiceTypesPage {
  static addServiceBtn = () => cy.get('.add-service-button');

  static serviceTypeRow = (index = 0) => cy.get(`.custom-tabs-tab-nav`).eq(index);

  static activeServiceTypeRow = () => cy.get('.custom-tabs-active');

  static serviceTypeDetail = () => cy.get('.custom-tabs-tab-content .tab-body-container');

  static serviceTypePriceDetail = () => cy.get('.custom-tabs-content .tab-body-header');

  static serviceTypeEditBtn = () => cy.get('.header-action-buttons-container .edit-button').eq(0);

  static serviceTypeDeleteBtn = () => cy.get('.header-action-buttons-container .delete-button').eq(0);

  static transactionTypeCreateBtn = () => ServiceTypesPage.serviceTypeDetail().contains('+ Add Transaction Type');

  static specificNotaryPricesTab = () => cy.get('.ant-tabs-tab').contains('Specific Notary Prices');

  static specificCompanyPricesTab = () => cy.get('.ant-tabs-tab').contains('Specific Company Prices');

  static generalInformationTab = () => cy.get('.ant-tabs-tab').contains('General Information');
}
