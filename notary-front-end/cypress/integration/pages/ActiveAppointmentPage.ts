export default class ActiveAppointmentPage {
  static appointmentTab = () => cy.get('.ant-tabs-nav .ant-tabs-nav-list');

  static appointmentSection = () => cy.get('.ant-tabs-content');

  static editAppointmentButton = () => cy.get('.appointment-info-action-buttons .flex').eq(1);

  static appointmentSectionHeaderButton = () => cy.get('.common-page-header .header-side .ant-btn');

  static contactLabelButton = (index = 0) => cy.get('.contact-label-button .ant-btn').eq(index);

  static appointmentCard = () => cy.get('.ant-tabs-tabpane-active .notary-appointments-wrapper .appointments-section');
}
