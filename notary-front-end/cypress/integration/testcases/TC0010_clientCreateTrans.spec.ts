/* eslint-disable cypress/no-unnecessary-waiting */

// import { adminAccount, clientEmployeeAccount } from '../constants/auth.constants';
// import { GRAPHQL_ROUTE, LOGIN_ROUTE } from '../constants/general.constants';
// import CreateTransactionPage from '../pages/CreateTransactionPage';
// import TransactionPage from '../pages/TransactionPage';
// import { aliasMutation, aliasQuery } from '../utils/graphql.utils';
// import { getTransRef, refreshTransRef } from '../utils/transaction.utils';

// const signatorySeed = {
//   firstName: 'Thuc',
//   lastName: 'Signatory',
//   email: 'wathui99@gmail.com',
//   phone: '0123456789',
//   address1: 'University of Alabama, 739 University Blvd E',
//   address2: 'HCM',
// };

// const appointmentSeed = {
//   address1: 'University of Alabama, 739 University Blvd',
//   address2: 'HCM',
// };

describe('should create transaction', () => {
  // before(() => {
  //   refreshTransRef();
  // });
  it('create transaction', () => {
    //   // catch login network event
    //   cy.intercept('POST', LOGIN_ROUTE).as('login');
    //   cy.intercept('POST', GRAPHQL_ROUTE, (req) => {
    //     // Queries
    //     aliasQuery(req, 'getUser'); // using for fetch user data (service type)
    //     // Mutation
    //     aliasMutation(req, 'createTransactionEntity'); // using create transaction
    //   });
    //   cy.intercept(
    //     'GET',
    //     'https://api.mapbox.com/geocoding/v5/mapbox.places/University%20of%20Alabama%2C%20739%20University%20Blvd%20E.json?country=us&limit=5&types=address%2Cplace%2Cpoi&language=en-US&access_token=pk.eyJ1IjoiZnIwc3RmMHgiLCJhIjoiY2tuNWlwMzd5MDRsbzJ3cmc4MzhpaHEzMiJ9.nnFWUkuEEQaNfuXtXwjU1w',
    //   ).as('searchAddress');
    //   cy.intercept(
    //     'GET',
    //     'https://api.mapbox.com/geocoding/v5/mapbox.places/University%20of%20Alabama%2C%20739%20University%20Blvd.json?country=us&limit=5&types=address%2Cplace%2Cpoi&language=en-US&access_token=pk.eyJ1IjoiZnIwc3RmMHgiLCJhIjoiY2tuNWlwMzd5MDRsbzJ3cmc4MzhpaHEzMiJ9.nnFWUkuEEQaNfuXtXwjU1w',
    //   ).as('searchAddressApp');
    //   // go to transaction route
    //   cy.visit('/transactions');
    //   cy.login(clientEmployeeAccount);
    //   TransactionPage.createBtn().should('exist');
    //   // create transaction
    //   TransactionPage.createBtn().click();
    //   cy.location('pathname').should('eq', '/transaction/create');
    //   // reference
    //   CreateTransactionPage.refInput().type(getTransRef());
    //   CreateTransactionPage.refInput().should('have.value', getTransRef());
    //   // description
    //   CreateTransactionPage.descInput().type('trans 0001');
    //   CreateTransactionPage.descInput().should('have.value', 'trans 0001');
    //   // service type
    //   cy.wait('@getUserQuery'); // wait fetch service type
    //   cy.wait(1000);
    //   CreateTransactionPage.dropdownServiceTypeBtn().should('exist');
    //   CreateTransactionPage.dropdownServiceTypeBtn().click({ force: true });
    //   CreateTransactionPage.itemServiceTypeList().should('have.length.gt', 0);
    //   CreateTransactionPage.itemServiceTypeList().first().click();
    //   // signatory
    //   CreateTransactionPage.addSignatoryBtn().click();
    //   CreateTransactionPage.signatoryFirstNameInput().type(signatorySeed.firstName);
    //   CreateTransactionPage.signatoryFirstNameInput().should('have.value', signatorySeed.firstName);
    //   CreateTransactionPage.signatoryLastNameInput().type(signatorySeed.lastName);
    //   CreateTransactionPage.signatoryLastNameInput().should('have.value', signatorySeed.lastName);
    //   CreateTransactionPage.signatoryEmailInput().type(signatorySeed.email);
    //   CreateTransactionPage.signatoryEmailInput().should('have.value', signatorySeed.email);
    //   CreateTransactionPage.signatoryPhoneInput().type(signatorySeed.phone);
    //   CreateTransactionPage.signatoryPhoneInput().should('have.value', signatorySeed.phone);
    //   CreateTransactionPage.signatoryAddress1Input().click();
    //   CreateTransactionPage.signatoryAddress1Input().type(signatorySeed.address1);
    //   CreateTransactionPage.signatoryAddress1Input().should('have.value', signatorySeed.address1);
    //   // eslint-disable-next-line cypress/no-unnecessary-waiting
    //   cy.wait('@searchAddress');
    //   CreateTransactionPage.signatoryAddressList().should('have.length.gt', 0);
    //   CreateTransactionPage.signatoryAddressList().first().click();
    //   CreateTransactionPage.signatoryAddress2Input().type(signatorySeed.address2);
    //   CreateTransactionPage.signatoryAddress2Input().should('have.value', signatorySeed.address2);
    //   CreateTransactionPage.signatorySubmit().click();
    //   // appointment
    //   CreateTransactionPage.addAppointmentBtn().click();
    //   CreateTransactionPage.selectSignatoryInput().click();
    //   cy.wait(100);
    //   CreateTransactionPage.signatoryList(`${signatorySeed.firstName} ${signatorySeed.lastName}`).first().click();
    //   cy.wait(100);
    //   CreateTransactionPage.outSideClick().first().click();
    //   CreateTransactionPage.datePickerInput().click();
    //   CreateTransactionPage.dateItemPicked().click();
    //   CreateTransactionPage.timePickerInput().click();
    //   CreateTransactionPage.timePickNow().first().click();
    //   CreateTransactionPage.appointmentAddress1Input().click();
    //   CreateTransactionPage.appointmentAddress1Input().type(appointmentSeed.address1);
    //   CreateTransactionPage.appointmentAddress1Input().should('have.value', appointmentSeed.address1);
    //   // eslint-disable-next-line cypress/no-unnecessary-waiting
    //   cy.wait('@searchAddressApp');
    //   CreateTransactionPage.appointmentAddressList().should('have.length.gt', 0);
    //   CreateTransactionPage.appointmentAddressList().first().click();
    //   CreateTransactionPage.appointmentAddress2Input().type(appointmentSeed.address2);
    //   CreateTransactionPage.appointmentAddress2Input().should('have.value', appointmentSeed.address2);
    //   CreateTransactionPage.submitAppointmentBtn().click();
    //   // save
    //   CreateTransactionPage.saveTransactionBtn().click();
    //   cy.wait('@createTransactionEntityMutation');
    //   cy.logout();
    // });
    // it('check transaction', () => {
    //   // catch login network event
    //   cy.intercept('POST', LOGIN_ROUTE).as('login');
    //   cy.intercept('POST', GRAPHQL_ROUTE, (req) => {
    //     // Queries
    //     aliasQuery(req, 'findTransactions'); // using for fetch transactions
    //   });
    //   cy.visit('/transactions');
    //   cy.login(adminAccount);
    //   cy.wait('@findTransactionsQuery');
    //   TransactionPage.transactionRef(getTransRef()).should('exist');
  });
});

export {};
