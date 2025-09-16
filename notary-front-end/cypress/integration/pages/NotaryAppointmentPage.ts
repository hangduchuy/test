export default class NotaryAppointmentPage {
  static uploadDocumentBtn = (): Cypress.Chainable => cy.get('.upload-returned-document-btn');

  static maskAsScannedDocument = (): Cypress.Chainable => cy.get('.mark-as-scanned-documents-btn');

  static maskAsScannedDocumentConfirmModal = (): Cypress.Chainable => cy.get('.mark-as-documents-scanned-modal');

  static historyAppointment = (): Cypress.Chainable => cy.get('.common-appointment-by-day-single');

  static rateClientButton = (): Cypress.Chainable => cy.get('.rate-client-btn');
}
