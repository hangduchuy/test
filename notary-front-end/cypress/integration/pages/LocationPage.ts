export default class LocationPage {
  static setMainLocationBtn = () => cy.get('.set-main-location-btn');

  static addLocationBtn = () => cy.get('.header-side button').contains('Location');
}
