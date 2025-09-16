// import GeneralInformation from 'routes/User/components/RoleNotary/components/GeneralInformation';
import type { IProfileTab } from 'types/profile';
import { RoleEnum } from 'types/user';

import Address from './Address';
import Availability from './Availability';
import BondAndInsurance from './BondAndInsurance';
import Company from './Company';
import Contacts from './ContactsAndEmails/Contacts';
import Emails from './ContactsAndEmails/Emails';
import DocumentShippingAddress from './DocumentShippingAddress';
import GeneralInformation from './GeneralInformation';
import NotaryCommissions from './NotaryCommissions';
import NotaryServiceTypes from './NotaryServiceTypes/NotaryServiceTypes';
import NotificationSettings from './NotificationSettings';
import Payment from './Payment';
import AddressInfo from './TabBarButtonContent/AddressInfo';
import AvailabilityInfo from './TabBarButtonContent/AvailabilityInfo';
import BondAndInsuranceInfo from './TabBarButtonContent/BondAndInsuranceInfo';
import CommissionInfo from './TabBarButtonContent/ComissionInfo';
import CompanyInfo from './TabBarButtonContent/CompanyInfo';
import ContactInfo from './TabBarButtonContent/ContactInfo';
import DocumentShippingInfo from './TabBarButtonContent/DocumentShippingInfo';
import EmailInfo from './TabBarButtonContent/EmailInfo';
import GeneralInfo from './TabBarButtonContent/GeneralInfo';
import NotaryServiceTypeInfo from './TabBarButtonContent/NotaryServiceTypeInfo';
import NotificationSettingsInfo from './TabBarButtonContent/NotificationSettingsInfo';
import PaymentInfo from './TabBarButtonContent/PaymentInfo';

const getProfileTabs: (userRole: RoleEnum | '') => IProfileTab[] = (userRole) => {
  let userTabs: IProfileTab[] = [];

  switch (userRole) {
    case RoleEnum.NOTARY:
      userTabs = [
        { titleId: 'shipping', component: DocumentShippingAddress, tabbarHeader: DocumentShippingInfo },
        { titleId: 'payment', component: Payment, tabbarHeader: PaymentInfo },
        { titleId: 'notaryServiceTypes', component: NotaryServiceTypes, tabbarHeader: NotaryServiceTypeInfo },
        { titleId: 'availability.default', component: Availability, tabbarHeader: AvailabilityInfo },
        { titleId: 'notaryCommissions.default', component: NotaryCommissions, tabbarHeader: CommissionInfo },
        { titleId: 'bondAndInsurance.default', component: BondAndInsurance, tabbarHeader: BondAndInsuranceInfo },
      ];
      break;
    case RoleEnum.CLIENT:
      userTabs = [{ titleId: 'company', component: Company, tabbarHeader: CompanyInfo }];
      break;
    default:
      break;
  }

  return [
    { titleId: 'generalInformation', component: GeneralInformation, tabbarHeader: GeneralInfo },
    { titleId: 'contacts', component: Contacts, tabbarHeader: ContactInfo },
    { titleId: 'emails', component: Emails, tabbarHeader: EmailInfo },
    { titleId: 'address', component: Address, tabbarHeader: AddressInfo },
    ...userTabs,
    { titleId: 'notificationSettings', component: NotificationSettings, tabbarHeader: NotificationSettingsInfo },
  ];
};

export default getProfileTabs;
