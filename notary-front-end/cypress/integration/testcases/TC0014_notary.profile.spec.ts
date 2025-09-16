import { notaryAccount } from '../constants/auth.constants';
import ROUTES from '../constants/routes.constants';
import { User } from '../constants/user.constants';
import CommonElements from '../pages/CommonElements';
import { loginWithFixture } from '../utils/graphql.utils';

describe('should have Notary Profile page', () => {
  before(() => {
    loginWithFixture({
      user: notaryAccount,
      role: User.NOTARY,
    });
    cy.visit(ROUTES.PROFILE);
  });

  it('should have extra contents compared to Admin and Client', () => {
    CommonElements.customNavBar()
      .should('contain', 'General Information')
      .and('contain', 'Phone Numbers')
      .and('contain', 'Emails')
      .and('contain', 'Address')
      .and('contain', 'Document Settings')
      .and('contain', 'Payment')
      .and('contain', 'Service Types')
      .and('contain', 'Availability')
      .and('contain', 'Notary Commissions')
      .and('contain', 'Bond & Insurance')
      .and('contain', 'Notification Settings');
  });

  it('should have Phone Number Tab', () => {
    CommonElements.customNavBar().contains('Phone Numbers').first().click();
    CommonElements.customNavBarContentProfileHeader()
      .contains('Phone Numbers')
      .parentsUntil('.custom-tabs-tab-content')
      .within(() => {
        cy.checkInputLabels(['Type', 'Label', 'Number'], '.gx-signin-form');
        cy.root().then((body) => {
          const currentPhoneNumberQty = body.find('.addable-input-element-container').length;
          cy.get('.addable-addPlus-more')
            .first()
            .click()
            .then(() => {
              expect(currentPhoneNumberQty).to.be.lessThan(body.find('.addable-input-element-container').length);
            });
        });
        cy.root().then((body) => {
          const currentPhoneNumberQty = body.find('.addable-input-element-container').length;
          cy.get('.icon-trash')
            .first()
            .click()
            .then(() => {
              expect(currentPhoneNumberQty).to.be.greaterThan(body.find('.addable-input-element-container').length);
            });
        });
      });
  });

  it('should have Emails Tab', () => {
    CommonElements.customNavBar().contains('Emails').first().click();
    CommonElements.customNavBarContentProfileHeader()
      .contains('Emails')
      .parentsUntil('.custom-tabs-tab-content')
      .within(() => {
        cy.checkInputLabels(['Email', 'Label'], '.gx-signin-form');
        cy.root().then((body) => {
          const currentPhoneNumberQty = body.find('.addable-input-element-container').length;
          cy.get('.addable-addPlus-more')
            .first()
            .click()
            .then(() => {
              expect(currentPhoneNumberQty).to.be.lessThan(body.find('.addable-input-element-container').length);
            });
        });
        cy.root().then((body) => {
          const currentPhoneNumberQty = body.find('.addable-input-element-container').length;
          cy.get('.icon.icon-trash')
            .first()
            .click()
            .then(() => {
              expect(currentPhoneNumberQty).to.be.greaterThan(body.find('.addable-input-element-container').length);
            });
        });
      });
  });

  it('should have Address Tab', () => {
    CommonElements.customNavBar().contains('Address').first().click();
    CommonElements.customNavBarContentProfileHeader()
      .contains('Address')
      .parentsUntil('.custom-tabs-tab-content')
      .within(() => {
        cy.checkInputLabels(['Address Line 1', 'Address Line 2', 'City', 'State', 'Zip code']);
      });
  });

  it('should have Documents Settings', () => {
    CommonElements.customNavBar().contains('Document Settings').first().click();
    CommonElements.customNavBarContentProfileHeader()
      .contains('Document Settings')
      .parentsUntil('.custom-tabs-tab-content')
      .within(() => {
        cy.get('.gx-payment-mailing-option')
          .contains('Specify Payment Mailing Address')
          .within(() => {
            cy.root().get('input').click();
          });
        cy.checkInputLabels([
          'Own a scanner and can return documents digitally',
          'Address Line 1',
          'Address Line 2',
          'City',
          'State',
          'Zip code',
        ]);
      });
  });

  it('should have Payment Tab', () => {
    CommonElements.customNavBar().contains('Payment').first().click();
    CommonElements.customNavBarContentProfileHeader()
      .contains('Payment')
      .parentsUntil('.custom-tabs-tab-content')
      .within(() => {
        cy.get('.gx-payment-mailing-option')
          .contains('Specify Payment Mailing Address')
          .within(() => {
            cy.root().get('input').click();
          });
        cy.checkInputLabels([
          'Address Line 1',
          'Address Line 2',
          'City',
          'State',
          'Zip code',
          'Make Check Payable To',
          'Choose Payment Method',
        ]);
      });
  });

  it('should have Service Types Tab', () => {
    CommonElements.customNavBar().contains('Service Types').first().click();
    CommonElements.customNavBarContentProfileHeader()
      .contains('Service Types')
      .parentsUntil('.custom-tabs-tab-content')
      .within(() => {
        cy.contains('Choose Specialized Service Types').should('exist');
      });
  });

  it('should have Availability Tab', () => {
    CommonElements.customNavBar().contains('Availability').first().click();
    CommonElements.customNavBarContentProfileHeader()
      .contains('Availability')
      .parentsUntil('.custom-tabs-tab-content')
      .within(() => {
        cy.contains('Monday').should('exist');
        cy.contains('Tuesday').should('exist');
        cy.contains('Wednesday').should('exist');
        cy.contains('Thursday').should('exist');
        cy.contains('Friday').should('exist');
        cy.contains('Saturday').should('exist');
        cy.contains('Sunday').should('exist');
      });
  });

  it('should have Notary Commissions Tab', () => {
    CommonElements.customNavBar().contains('Notary Commissions').first().click();
    CommonElements.customNavBarContentProfileHeader()
      .contains('Notary Commissions')
      .parentsUntil('.custom-tabs-tab-content')
      .as('ContentElement');
    cy.get('@ContentElement').within(() => {
      cy.get('button').contains('Notary Commissions').click();
    });
    CommonElements.modalBody().within(() => {
      cy.checkInputLabels(['State', 'County', 'Commission Number', 'Commission Period', 'Certifcates']);
      CommonElements.defaultCancelButton().click();
    });
  });

  it('should have Bond & Insurance Tab', () => {
    CommonElements.customNavBar().contains('Bond & Insurance').first().click();
    CommonElements.customNavBarContentProfileHeader()
      .contains('Bond & Insurance')
      .parentsUntil('.custom-tabs-tab-content')
      .as('ContentElement');
    cy.get('@ContentElement').within(() => {
      cy.get('button').contains('Car Insurance Document').click();
    });
    CommonElements.modalBody().within(() => {
      cy.checkInputLabels(['Policy Number', 'Issuing Company', 'Policy Effective Date', 'Insurance/Bond Certificates']);
      CommonElements.defaultCancelButton().click();
    });
    cy.get('@ContentElement').within(() => {
      cy.get('button').contains('EO Insurance Document').click();
    });
    CommonElements.modalBody().within(() => {
      cy.checkInputLabels(['Policy Number', 'Issuing Company', 'Policy Effective Date', 'Insurance/Bond Certificates']);
      CommonElements.defaultCancelButton().click();
    });
    cy.get('@ContentElement').within(() => {
      cy.get('button').contains('Bond Document').click();
    });
    CommonElements.modalBody().within(() => {
      cy.checkInputLabels(['Policy Number', 'Issuing Company', 'Policy Effective Date', 'Insurance/Bond Certificates']);
      CommonElements.defaultCancelButton().click();
    });
  });

  it('should have Notification Settings Tab', () => {
    CommonElements.customNavBar().contains('Notification Settings').first().click();
    CommonElements.customNavBarContentProfileHeader()
      .contains('Notification Settings')
      .parentsUntil('.custom-tabs-tab-content')
      .as('ContentElement');
    cy.get('@ContentElement').within(() => {
      cy.checkInputLabels(['Profile', 'Transaction', 'Appointment', 'Assignment', 'Payment', 'Invoice']);
    });
  });
});
