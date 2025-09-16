// import { useSelector } from 'react-redux';
// import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import ROUTES from 'constants/route';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import { useTranslation } from 'react-i18next';
import { CompanyRoleEnum, RoleEnum } from 'types/user';

export interface RouteDisplayValues {
  rolesAllowed: RoleEnum[] | RoleEnum;
  text: any;
  iconClass: string;
  matched_routes?: ROUTES[];
  blocked?: boolean;
}

export const useRoutesDisplayValues = (): Record<string, RouteDisplayValues> => {
  const { t } = useTranslation();
  const user = useCurrentLoggedInUser();

  const userManagementPermission =
    user.usersLocations?.some((uL) => uL.manageUsersPermission) ||
    user.role === RoleEnum.ADMIN ||
    user.companyRole === CompanyRoleEnum.ADMIN;
  // const clientLocationPermissions = user.companyRole === CompanyRoleEnum.ADMIN;
  return {
    [ROUTES.DASHBOARD]: {
      rolesAllowed: [RoleEnum.ADMIN, RoleEnum.CLIENT],
      text: t('sidebar.dashboard.default'),
      iconClass: 'icon icon-data-display',
    },
    [ROUTES.TRANSACTIONS]: {
      rolesAllowed: [RoleEnum.ADMIN, RoleEnum.CLIENT],
      text: t('sidebar.transaction'),
      iconClass: 'icon icon-tasks',
      matched_routes: [ROUTES.TRANSACTION_CREATE],
    },
    [ROUTES.APPOINTMENTS]: {
      rolesAllowed: [RoleEnum.ADMIN],
      text: t('sidebar.appointment'),
      iconClass: 'icon icon-hotel-booking',
    },
    [ROUTES.SERVICE_TYPES]: {
      rolesAllowed: [RoleEnum.ADMIN, RoleEnum.CLIENT],
      text: t('sidebar.serviceTypes'),
      iconClass: 'icon icon-refer',
    },
    [ROUTES.ACCOUNTING]: {
      rolesAllowed: [RoleEnum.ADMIN],
      text: t('sidebar.accounting'),
      iconClass: 'icon icon-data-display',
      matched_routes: [ROUTES.ACCOUNTING_DETAIL],
    },
    [ROUTES.SYSTEM_LOG]: {
      rolesAllowed: [RoleEnum.ADMIN],
      text: t('sidebar.systemLog'),
      iconClass: 'icon icon-hotel-booking',
    },
    [ROUTES.ACTIVE_APPOINTMENTS]: {
      rolesAllowed: [RoleEnum.NOTARY, RoleEnum.SIGNATORY],
      text: t('sidebar.activeAppointments'),
      iconClass: 'icon icon-hotel-booking',
    },
    [ROUTES.HISTORY_APPOINTMENTS]: {
      rolesAllowed: [RoleEnum.NOTARY, RoleEnum.SIGNATORY],
      text: t('sidebar.historyAppointments'),
      iconClass: 'icon icon-select',
    },
    [ROUTES.COMPANY_LOCATION]: {
      rolesAllowed: [RoleEnum.CLIENT],
      text: 'Office Locations',
      iconClass: 'icon icon-location',
      // blocked: !clientLocationPermissions,
    },
    [ROUTES.USERS]: {
      rolesAllowed: [RoleEnum.ADMIN, RoleEnum.CLIENT],
      text: t('sidebar.usersRoles'),
      iconClass: 'icon icon-user',
      blocked: !userManagementPermission,
    },
  };
};
