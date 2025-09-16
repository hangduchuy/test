import { GeneralAlias } from '../constants/alias.constants';
import { signatoryAccount } from '../constants/auth.constants';
import { Fixture } from '../constants/fixture.constants';
import { MOCK_NEW_SIGNATORY_SIGN_UP, SIGNUP_ROUTE } from '../constants/general.constants';
import ROUTES from '../constants/routes.constants';
import { User } from '../constants/user.constants';
import CommonElements from '../pages/CommonElements';
import { convertToAlias } from '../utils/general';
import { loginWithFixture } from '../utils/graphql.utils';

describe('should have Notary Profile page', () => {
  beforeEach(() => {
    cy.intercept('POST', SIGNUP_ROUTE, (req) => {
      req.reply({ fixture: Fixture.SIGNATORY_SIGNUP });
    }).as('signup');

    loginWithFixture({
      user: signatoryAccount,
      role: User.SIGNATORY,
    });
    cy.visit(ROUTES.PROFILE);
  });

  it('should sign up new account', () => {
    cy.logout();

    cy.mockGraphql({
      operationName: GeneralAlias.GET_USER,
      fixtureName: Fixture.SIGNATORY_SIGNUP_GET_USER,
    });

    cy.visit('/');
    cy.location('pathname').should('include', ROUTES.SIGN_IN);
    cy.get('.signUpBtn').click();
    cy.location('pathname').should('include', ROUTES.SIGN_UP);
    cy.get('.gx-app-login-content')
      .should('contain', 'Email')
      .should('contain', 'First Name')
      .should('contain', 'Last Name')
      .should('contain', 'Password')
      .should('contain', 'Re-enter password');

    Object.keys(MOCK_NEW_SIGNATORY_SIGN_UP).forEach((inputName, index) => {
      cy.get('.input-field-container')
        .eq(index)
        .type(MOCK_NEW_SIGNATORY_SIGN_UP[inputName as keyof typeof MOCK_NEW_SIGNATORY_SIGN_UP]);
    });
    cy.get('.ant-btn').click();
    cy.wait(convertToAlias('signup'));
    cy.wait(convertToAlias(GeneralAlias.GET_USER));
    cy.location('pathname').should('include', ROUTES.USER_WIZARD);
    cy.get('.gx-justify-content-center .ant-btn').click();
  });

  it('should have extra contents compared to Admin and Client', () => {
    CommonElements.customNavBar()
      .should('contain', 'General Information')
      .and('contain', 'Phone Numbers')
      .and('contain', 'Emails')
      .and('contain', 'Address')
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
