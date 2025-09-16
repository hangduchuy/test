// THESE HOOKS ARE EXTRACTED BECAUSE OF CIRCULAR DEPENDENCIES
import IconComponent from 'components/common/IconComponent';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import React from 'react';
import type { IAssignLocationRoleTwoColumnMapper, ILocation } from 'types/location';
import { CompanyRoleEnum } from 'types/user';

export const useTwoColumnsUserFormProps: () => IAssignLocationRoleTwoColumnMapper = () => {
  const { companyRole, usersLocations } = useCurrentLoggedInUser();
  const isCurrentUserCompanyAdmin = companyRole === CompanyRoleEnum.ADMIN;
  const usersLocationsWithPermissions = usersLocations?.reduce((acc, perm) => {
    if (perm.manageUsersPermission) acc.push(perm.location.id);
    return acc;
  }, [] as string[]);

  const rightColumnMapper = (v: ILocation) => ({
    component: (
      <div className='flex items-center'>
        <div className='mr-1'>
          <IconComponent name='location' />
        </div>
        <div className='line-clamp-2'>
          {v.name} - {v.address?.address1}
        </div>
      </div>
    ),
    className: !isCurrentUserCompanyAdmin && !usersLocationsWithPermissions?.includes(v.id) ? 'greyed-out' : '',
    disableRow: !isCurrentUserCompanyAdmin && !usersLocationsWithPermissions?.includes(v.id),
  });

  const leftColumnMapper = (v: ILocation) => ({
    component: (
      <div className='flex items-center'>
        <div className='mr-1'>
          <IconComponent name='location' />
        </div>
        <div className='line-clamp-2'>
          {v.name} - {v.address?.address1}
        </div>
      </div>
    ),
    className: !isCurrentUserCompanyAdmin && !usersLocationsWithPermissions?.includes(v.id) ? 'greyed-out' : '',
    disableRow: !isCurrentUserCompanyAdmin && !usersLocationsWithPermissions?.includes(v.id),
  });

  return {
    rightColumnMapper,
    leftColumnMapper,
  };
};
