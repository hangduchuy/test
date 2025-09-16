import { notaryAccount } from '../constants/auth.constants';
import { Fixture } from '../constants/fixture.constants';
import ROUTES from '../constants/routes.constants';
import { User } from '../constants/user.constants';
import CommonElements from '../pages/CommonElements';
import NotaryAppointmentPage from '../pages/NotaryAppointmentPage';
import { convertToAlias } from '../utils/general';
import { loginWithFixture } from '../utils/graphql.utils';
import Operation from '../utils/operation';

describe('Rate notary after job', () => {
  before(() => {
    cy.mockGraphql({
      operationName: Operation.appointment.find,
      fixtureName: Fixture.NOTARY_APPOINTMENTS,
    });

    loginWithFixture({
      user: notaryAccount,
      role: User.NOTARY,
    });

    cy.visit(ROUTES.OVERDUE_APPOINTMENTS);

    cy.wait(convertToAlias(Operation.appointment.find));
  });

  it('should have rate button', () => {
    NotaryAppointmentPage.rateClientButton().should('exist');
  });

  it('should have client rating of notary', () => {
    cy.get('.notary-client-rating')
      .should('exist')
      .within(() => {
        cy.contains('Your Client Rating');
        cy.get('.ant-avatar').should('exist');
        cy.get('.ant-rate').should('exist');
      });
  });

  it('should have client list modal to rate', () => {
    NotaryAppointmentPage.historyAppointment()
      .eq(1)
      .within(() => {
        NotaryAppointmentPage.rateClientButton().first().click();
      });
    CommonElements.modalWrapper()
      .should('exist')
      .within(() => {
        cy.contains('Partner Rating');
      });

    CommonElements.modalDefaultCloseButton().click();
    CommonElements.modalWrapper().should('not.exist');
  });

  it('should have rating modal to rate client when click on rating button', () => {
    NotaryAppointmentPage.historyAppointment()
      .eq(1)
      .within(() => {
        NotaryAppointmentPage.rateClientButton().first().click();
      });
    CommonElements.modalWrapper()
      .should('exist')
      .within(() => {
        cy.get('.rate-button').click();
      });
    CommonElements.modalWrapper().within(() => {
      cy.get('.user-full-name').should('exist');
      cy.get('.ant-rate').should('exist');
      cy.get('.rating-experience').should('exist');
    });
  });
});
