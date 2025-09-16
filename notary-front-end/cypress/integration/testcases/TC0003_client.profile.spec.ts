import { GeneralAlias } from '../constants/alias.constants';
import { clientEmployeeAccount } from '../constants/auth.constants';
import { Fixture } from '../constants/fixture.constants';
import ROUTES from '../constants/routes.constants';
import { User } from '../constants/user.constants';
import CommonElements from '../pages/CommonElements';
import ProfilePage from '../pages/ProfilePage';
import { convertToAlias } from '../utils/general';
import { loginWithFixture, mockCommonGraphql } from '../utils/graphql.utils';

describe('Client Specific Profile', () => {
  before(() => {
    mockCommonGraphql();

    loginWithFixture({
      user: clientEmployeeAccount,
      role: User.EMPLOYEE,
    });

    cy.visit(ROUTES.PROFILE);
    cy.wait(convertToAlias(GeneralAlias.GET_USER));
  });

  it('should have Profile tabs', () => {
    cy.mockGraphql({
      operationName: GeneralAlias.UPDATE_USER,
      fixtureName: Fixture.UPDATE_USER,
    });

    CommonElements.customNavBar()
      .should('contain', 'General Information')
      .and('contain', 'Phone Numbers')
      .and('contain', 'Emails')
      .and('contain', 'Address')
      .and('contain', 'Company')
      .and('contain', 'Notification Settings');
    ProfilePage.saveButton().click();
    cy.wait(convertToAlias(GeneralAlias.UPDATE_USER));
  });
  // General Information Tab
  it('should have General Information tab fields', () => {
    const ProfileGeneralInformationTab = ProfilePage.generalInformationTab;
    ProfileGeneralInformationTab.firstName().should('exist');
    ProfileGeneralInformationTab.lastName().should('exist');

    ProfileGeneralInformationTab.uploadButton().click();
    ProfileGeneralInformationTab.avatarModalForm().should('exist');
    ProfileGeneralInformationTab.cancelAvatarButtonForm().click();
    ProfileGeneralInformationTab.avatarModalForm().should('not.exist');
  });
  // Phone Numbers tab
});
