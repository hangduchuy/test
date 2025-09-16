import CommonElements from './CommonElements';

export default class UsersPage {
  static createUserButton = () => cy.get('.header-side button').contains('User');

  static disableUserButton = () => CommonElements.slideInBody().contains('Disable User');
}
