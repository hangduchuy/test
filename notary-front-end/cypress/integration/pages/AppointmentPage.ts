export default class AppointmentPage {
  static appointmentTab = () => cy.get('.ant-tabs-nav .ant-tabs-nav-list');

  static approveTabButton = () => cy.get('.ant-tabs-nav-wrap').contains('Accepted');

  static requestedTabButton = () => cy.get('.ant-tabs-nav-wrap').contains('Requested');

  static unassignedTabButton = () => cy.get('.ant-tabs-nav-wrap').contains('Unassigned');

  static allAppointmentTabButton = () => cy.get('.ant-tabs-nav-wrap').contains('All');

  static appointmentCard = (index = 0) => cy.get('.ant-tabs-tabpane-active .ant-card.gx-card-widget').eq(index);
}
