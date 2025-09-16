import { notaryAccount } from '../constants/auth.constants';
import { Fixture } from '../constants/fixture.constants';
import { User } from '../constants/user.constants';
import CommonElements from '../pages/CommonElements';
import NotaryAppointmentPage from '../pages/NotaryAppointmentPage';
import { convertToAlias } from '../utils/general';
import { loginWithFixture } from '../utils/graphql.utils';
import Operation from '../utils/operation';

describe('Returned Document Upload', () => {
  before(() => {
    loginWithFixture({
      user: notaryAccount,
      role: User.NOTARY,
    });

    cy.mockGraphql({
      operationName: Operation.appointment.find,
      fixtureName: Fixture.NOTARY_APPOINTMENTS,
    });

    cy.wait(convertToAlias(Operation.appointment.find));
  });

  it('should have upload document button', () => {
    NotaryAppointmentPage.uploadDocumentBtn().should('exist');
  });

  it('should show upload returned document modal', () => {
    NotaryAppointmentPage.uploadDocumentBtn().should('exist').first().click();
    CommonElements.modalWrapper()
      .should('exist')
      .within(() => {
        cy.contains('Upload Signed Documents');
        cy.get('.ant-upload').should('exist');
      });
  });

  it('should verify upload returned document', () => {
    CommonElements.modalWrapper().within(() => {
      cy.get('.confirm-button').should('exist').click();
      cy.get('.input-error').should('exist');
      cy.get('.cancel-button').click();
    });
    CommonElements.modalWrapper().should('not.be.visible');
  });

  it('should show error when click Mark as documents scanned before upload least 1 returned document', () => {
    cy.mockGraphql({
      operationName: Operation.appointment.update,
      fixtureName: Fixture.APPOINTMENT_SCANNED_ERROR,
    });

    NotaryAppointmentPage.maskAsScannedDocument().click();
    NotaryAppointmentPage.maskAsScannedDocumentConfirmModal()
      .should('exist')
      .within(() => {
        cy.get('.confirm-btn').should('exist').click();
      });

    cy.wait(convertToAlias(Operation.appointment.update));

    cy.get('.ant-notification-notice-icon-error').should('exist');
    NotaryAppointmentPage.maskAsScannedDocumentConfirmModal().should('not.exist');

    NotaryAppointmentPage.maskAsScannedDocument().click();
    NotaryAppointmentPage.maskAsScannedDocumentConfirmModal()
      .should('exist')
      .within(() => {
        cy.get('.cancel-btn').should('exist').click();
      });
    NotaryAppointmentPage.maskAsScannedDocumentConfirmModal().should('not.exist');
  });
});
