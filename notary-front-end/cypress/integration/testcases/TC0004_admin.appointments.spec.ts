import { AppointmentAlias } from '../constants/alias.constants';
import { adminAccount } from '../constants/auth.constants';
import { Fixture } from '../constants/fixture.constants';
import ROUTES from '../constants/routes.constants';
import { User } from '../constants/user.constants';
import AppointmentPage from '../pages/AppointmentPage';
import CommonElements from '../pages/CommonElements';
import { convertToAlias } from '../utils/general';
import { loginWithFixture, mockCommonGraphql } from '../utils/graphql.utils';
import Operation from '../utils/operation';
// import { LOGIN_ROUTE } from '../../constants/general.constants';

describe('Client Appointments', () => {
  before(() => {
    mockCommonGraphql();

    loginWithFixture({
      user: adminAccount,
      role: User.ADMIN,
    });
    cy.visit(ROUTES.APPOINTMENTS);
  });

  it('should have 4 tabs', () => {
    AppointmentPage.appointmentTab()
      .should('contain', 'Accepted')
      .and('contain', 'Requested')
      .and('contain', 'Unassigned')
      .and('contain', 'All');
  });

  it('should query for appointments data based on tabs', () => {
    cy.mockGraphql({
      operationName: Operation.appointment.find,
      fixtureName: Fixture.ADMIN_APPOINTMENTS,
      alias: AppointmentAlias.APPROVED_APPOINTMENT,
    });
    cy.mockGraphql({
      operationName: Operation.appointment.find,
      fixtureName: Fixture.ADMIN_APPOINTMENTS,
      alias: AppointmentAlias.REQUESTED_APPOINTMENT,
    });
    cy.mockGraphql({
      operationName: Operation.appointment.find,
      fixtureName: Fixture.ADMIN_APPOINTMENTS,
      alias: AppointmentAlias.UNASSIGNED_APPOINTMENT,
    });
    cy.mockGraphql({
      operationName: Operation.appointment.find,
      fixtureName: Fixture.ADMIN_APPOINTMENTS,
    });

    // AppointmentPage.approveTabButton().should('exist').click();
    // cy.wait(convertToAlias(AppointmentAlias.APPROVED_APPOINTMENT));

    AppointmentPage.requestedTabButton().should('exist').click();
    cy.wait(convertToAlias(AppointmentAlias.REQUESTED_APPOINTMENT));

    AppointmentPage.unassignedTabButton().should('exist').click();
    cy.wait(convertToAlias(AppointmentAlias.UNASSIGNED_APPOINTMENT));

    AppointmentPage.allAppointmentTabButton().should('exist').click();
    cy.wait(convertToAlias(Operation.appointment.find));

    AppointmentPage.appointmentCard().click();
    CommonElements.slideInBody().within(() => {
      // AppointmentPage.appointmentCard().click();
      cy.checkIfContainValues([
        'Notary',
        'Signatories',
        'Description',
        'Client Price',
        'Notary Cost',
        'Date & Time',
        'Duration',
        // 'Address Line 1',
        // 'Address Line 2',
        // 'City',
        // 'State',
        // 'Zip',
      ]);
    });
  });
});

export default {};
