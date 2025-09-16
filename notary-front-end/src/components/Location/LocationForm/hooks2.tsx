// THESE HOOKS ARE EXTRACTED BECAUSE OF CIRCULAR DEPENDENCIES
import Avatar from 'antd/lib/avatar/avatar';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import React from 'react';
import type { IAssignLocationRoleTwoColumnMapper } from 'types/location';
import type { IUser } from 'types/user';
import { CompanyRoleEnum } from 'types/user';
import { fastGetDefaultAvatarUrl } from 'utils';

export const useTwoColumnsLocationFormProps: () => IAssignLocationRoleTwoColumnMapper = () => {
  const { companyRole, usersLocations } = useCurrentLoggedInUser();
  const isCurrentUserCompanyAdmin = companyRole === CompanyRoleEnum.ADMIN;
  const usersLocationsWithPermissions = usersLocations?.reduce((acc, perm) => {
    if (perm.manageUsersPermission) acc.push(perm.location.id);
    return acc;
  }, [] as string[]);

  const rightColumnMapper = (u: IUser) => ({
    component: (
      <div className='flex items-center'>
        <div className='w-8'>
          <Avatar src={fastGetDefaultAvatarUrl(u)} />
        </div>
        <div className='line-clamp-2 px-2'>
          {u.firstName} {u.lastName}
        </div>
      </div>
    ),
    className: !isCurrentUserCompanyAdmin && !usersLocationsWithPermissions?.includes(u.id) ? 'greyed-out' : '',
    disableRow: !isCurrentUserCompanyAdmin && !usersLocationsWithPermissions?.includes(u.id),
  });

  const leftColumnMapper = (u: IUser) => ({
    component: (
      <div className='flex items-center'>
        <div>
          <Avatar src={fastGetDefaultAvatarUrl(u)} />
        </div>
        <div className='line-clamp-2 px-2'>
          {u.firstName} {u.lastName}
        </div>
      </div>
    ),
    className: !isCurrentUserCompanyAdmin && !usersLocationsWithPermissions?.includes(u.id) ? 'greyed-out' : '',
    disableRow: !isCurrentUserCompanyAdmin && !usersLocationsWithPermissions?.includes(u.id),
  });

  return {
    rightColumnMapper,
    leftColumnMapper,
  };
};
