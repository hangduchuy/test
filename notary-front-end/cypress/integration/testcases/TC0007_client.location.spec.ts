/* eslint-disable cypress/no-unnecessary-waiting */
import { GeneralAlias } from '../constants/alias.constants';
import { clientSuperAccount } from '../constants/auth.constants';
import { Fixture } from '../constants/fixture.constants';
import { MOCK_LOCATION_FORM } from '../constants/general.constants';
import ROUTES from '../constants/routes.constants';
import { User } from '../constants/user.constants';
import CommonElements from '../pages/CommonElements';
import LocationPage from '../pages/LocationPage';
import { convertToAlias } from '../utils/general';
import {
  interceptGraphQLToGetAlias,
  loginWithFixture,
  mockCommonGraphql,
  mockLocationGraphql,
} from '../utils/graphql.utils';

describe('should have manage location page', () => {
  beforeEach(() => {
    mockCommonGraphql();
    mockLocationGraphql();

    cy.mockGraphql({
      operationName: GeneralAlias.GET_USERS_IN_LOCATION_FORM,
      fixtureName: Fixture.GET_USERS_IN_LOCATION_FORM,
    });

    cy.mockGraphql({
      operationName: GeneralAlias.CREATE_OR_UPDATE_USERS_LOCATIONS,
      fixtureName: Fixture.CREATE_OR_UPDATE_USERS_LOCATIONS,
    });

    loginWithFixture({
      user: clientSuperAccount,
      role: User.CLIENT,
    });
    cy.visit(ROUTES.COMPANY_LOCATION);
    cy.wait(convertToAlias(GeneralAlias.FIND_LOCATION));
  });

  // it('should call mutation when click on Set As Main Location button', () => {
  //   cy.wait(2000);
  //   interceptGraphQLToGetAlias({ name: 'updateUser', type: 'mutation', stub: {} });
  //   LocationPage.setMainLocationBtn().contains('Set As Main Location').first().click();
  //   cy.wait('@updateUserMutation');
  // });

  it('should have location button and show modal on click', () => {
    LocationPage.addLocationBtn().click();
    CommonElements.modalBody().then(() => {
      // const inputLabels = Object.keys(MOCK_LOCATION_FORM).map(k => {
      //   const text = k.replace(/([A-Z])/g, " $1");
      //   return text.charAt(0).toUpperCase() + text.slice(1);
      // })
      cy.checkInputLabels([
        'Location Name',
        'Phone Number',
        'Address Line 1',
        'Address Line 2',
        'City',
        'State',
        'Zip',
      ]);
      // first step of location form
      cy.fastInputToFields(MOCK_LOCATION_FORM);
      CommonElements.defaultConfirmButton().first().click();
      // second step of location form
      interceptGraphQLToGetAlias({ name: 'validateShippingAccountNumber', stub: {} });
      // cy.fastInputToFields(MOCK_FEDEX_ACCOUNT_NO);
      cy.mockGraphql({
        operationName: GeneralAlias.CREATE_LOCATION,
        fixtureName: Fixture.LOCATION_CREATE,
      });
      CommonElements.defaultConfirmButton().click();
      // CommonElements.twoColumnForm().should('exist');
      // CommonElements.leftColumn().then((body) => {
      //   let leftRowQty = 0;
      //   if (body.find('.left-column-row').length > 0) {
      //     leftRowQty = body.find('.left-column-row').length;
      //   }
      //   CommonElements.rightColumn().then((rightBody) => {
      //     if (rightBody.find('.right-column-row').length > 0) {
      //       CommonElements.rightColumnAddButton()
      //         .click()
      //         .then(() => {
      //           if (body.find('.left-column-row').length === leftRowQty) {
      //             throw new Error("Right Column Click doesn't work!");
      //           }
      //         });
      //     }
      //   });
      // });
      // interceptGraphQLToGetAlias({ name: 'createLocation', type: 'mutation', stub: {} });
      // CommonElements.defaultConfirmButton().first().click();
      // cy.wait('@createLocationMutation');
      // CommonElements.modalDefaultCloseButton().click();
    });
  });

  it('should show edit location column and a save button', () => {
    cy.wait(500);
    CommonElements.tableRowMainContents().click();
    cy.wait(convertToAlias(GeneralAlias.GET_USERS_IN_LOCATION_FORM));

    CommonElements.slideInBody().within(() => {
      cy.root().should('contain', 'Manage Location Users').and('contain', 'Location Details');
      CommonElements.defaultConfirmButton().click();
      cy.wait(convertToAlias(GeneralAlias.CREATE_OR_UPDATE_USERS_LOCATIONS));
    });
  });
});
