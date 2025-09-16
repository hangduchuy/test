export default class ProfilePage {
  static contentClass = '.custom-tabs-tab-content';

  static content = () => cy.get(ProfilePage.contentClass);

  static saveButton = () => cy.get('.custom-tabs-content-active .gx-tab-content-header .profile-save-button');

  static generalInformationTab = {
    firstName: () => cy.get(`${ProfilePage.contentClass} input[name=firstName]`),
    lastName: () => cy.get(`${ProfilePage.contentClass} input[name=lastName]`),
    uploadButton: () => cy.get('.ant-btn.upload-button'),
    avatarModalForm: () => cy.get('.gx-avatar-upload-form'),
    cancelAvatarButtonForm: () => cy.get('.gx-avatar-upload-form button').contains('Cancel'),
  };
}
