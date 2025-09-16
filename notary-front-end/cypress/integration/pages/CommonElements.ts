export default class CommonElements {
  static customNavBar = () => cy.get('.custom-tabs-nav-bar');

  static customNavBarContent = () => cy.get('.custom-tabs-tab-content');

  static customNavBarContentProfileHeader = () => cy.get('.custom-tabs-tab-content .gx-tab-content-header');

  static inputLabel = (inputName?: string) =>
    cy.get(`.input-outer-container${inputName ? `.name-${inputName}` : ''} label`);

  static dataField = () => cy.get(`.data-field-container span`);

  static inputField = (inputName?: string) =>
    cy.get(`.input-field-container${inputName ? `.name-${inputName}` : ''} input`);

  static modalWrapper = () => cy.get('.ant-modal-wrap');

  static modalBody = () => cy.get('.ant-modal-body');

  static modalDefaultCloseButton = () => cy.get('.ant-modal-close-x .ant-modal-close-icon');

  static defaultConfirmButton = (wrapper?: string) => cy.get(`${wrapper ? `${wrapper} ` : ''}.confirm-button`);

  static defaultCancelButton = (wrapper?: string) => cy.get(`${wrapper ? `${wrapper} ` : ''}.cancel-button`);

  static twoColumnForm = () => cy.get('.two-column-form');

  static rightColumn = () => cy.get('.two-column-form .right-column-form');

  static leftColumn = () => cy.get('.two-column-form .left-column-form');

  static rightColumnAddButton = (index = 0) =>
    cy.get('.two-column-form .right-column-form .right-column-row button').eq(index);

  static leftColumnAddButton = (index = 0) =>
    cy.get('.two-column-form .left-column-form .left-column-row button').eq(index);

  static tableRowMainContents = (index = 0) => cy.get('.base-body').find('.ant-table-row').eq(index);

  static slideInBody = () => cy.get('.slide-in-container');

  static drawerBody = () => cy.get('.ant-drawer-wrapper-body');

  static drawerTitle = () => cy.get('.ant-drawer-wrapper-body .ant-drawer-header');

  static drawerContent = () => cy.get('.ant-drawer-wrapper-body .ant-drawer-body');

  static drawerCloseBtn = () => cy.get('.ant-drawer-close > .anticon');

  static sweetAlertBody = () => cy.get('.sweet-alert');

  static baseStructure = () => cy.get('.base-structure');

  static baseStructureHeadUnder = () => CommonElements.baseStructure().find('.base-head-under');

  static commonHorizontalNavList = () => cy.get('.ant-tabs-nav-list');

  static slideInCloseBtn = () => cy.get('.slide-in .side-close-button button');

  static customTabBodyHeader = (): Cypress.Chainable => cy.get('.custom-tabs-tab-content .tab-body-header');

  static customTabBar = (): Cypress.Chainable => cy.get('.custom-tabs-tab-nav');

  static customTabBodyContent = (): Cypress.Chainable => cy.get('.custom-tabs-tab-content .tab-body-content');

  static layoutHeader = (): Cypress.Chainable => cy.get('.ant-layout-header');

  static tableBody = (): Cypress.Chainable => cy.get('.ant-table-wrapper .ant-table-tbody');

  static errorNotification = (): Cypress.Chainable => cy.get('.ant-notification-notice-icon-error');

  static favoriteUserIcon = (): Cypress.Chainable => cy.get('.user-favorite-icon');
}
