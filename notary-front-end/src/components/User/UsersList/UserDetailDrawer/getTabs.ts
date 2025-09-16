import type { IUser } from 'types/user';
import { CompanyRoleEnum, RoleEnum } from 'types/user';
import type { ITabsData } from 'types/UserTable';

import Address from './AdminViewTabs/Address';
import Availability from './AdminViewTabs/Availability';
import BondAndInsurance from './AdminViewTabs/BondAndInsurance';
import Company from './AdminViewTabs/Company';
import ContactInformation from './AdminViewTabs/ContactInformation';
import DocumentShippingAddress from './AdminViewTabs/DocumentShippingAddress';
import EmailInformation from './AdminViewTabs/EmailInformation';
import GeneralInformation from './AdminViewTabs/GeneralInformation';
import NotaryCommissions from './AdminViewTabs/NotaryCommissions';
import Payment from './AdminViewTabs/Payment';
import ServiceTypes from './AdminViewTabs/ServiceTypes';
import ClientViewGeneralInformation from './ClientViewTabs/ClientViewGeneralInformation';
import ClientViewManageLocations from './ClientViewTabs/ClientViewManageLocations';

const getTabs: (user: IUser, loggedInUser: IUser) => ITabsData[] = (user, loggedInUser) => {
  let userTabs: ITabsData[] = [];
  const userRole = user.role;
  const loggedInUserRole = loggedInUser.role;
  if (loggedInUserRole === RoleEnum.ADMIN) {
    switch (userRole) {
      case RoleEnum.NOTARY:
        userTabs = [
          { Component: DocumentShippingAddress, titleId: 'shipping' },
          { Component: Payment, titleId: 'payment' },
          { Component: Availability, titleId: 'availability' },
          { Component: NotaryCommissions, titleId: 'notaryCommissions.default' },
          { Component: BondAndInsurance, titleId: 'bondAndInsurance.default' },
        ];
        break;

      case RoleEnum.CLIENT:
        userTabs = [
          { Component: ServiceTypes, titleId: 'serviceTypes' },
          { Component: Company, titleId: 'company' },
        ];
        break;
      default:
        break;
    }
  } else {
    const manageLocationTab =
      user.companyRole === CompanyRoleEnum.REGULAR && user.id !== loggedInUser.id
        ? [{ Component: ClientViewManageLocations, titleId: 'manageLocations' }]
        : [];
    return [{ Component: ClientViewGeneralInformation, titleId: 'generalInformation' }, ...manageLocationTab];
  }

  return [
    { Component: GeneralInformation, titleId: 'generalInformation' },
    { Component: EmailInformation, titleId: 'emails' },
    { Component: ContactInformation, titleId: 'contacts' },
    { Component: Address, titleId: 'address' },
    ...userTabs,
  ];
};

export default getTabs;
