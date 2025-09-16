 
import { CompanyRoleType, RoleType, StatusType } from '@common/constants/user.constant';
import { NoLocationAssignedException } from '@exceptions/no-location-assigned.exception';
import { UserDisabledException } from '@exceptions/user-disabled.exception';
import type { UserEntity } from '@modules/user/user.entity';
import { BadRequestException } from '@nestjs/common';

export function validateExtraAuthCondition(user: UserEntity): void {
  if (user?.status === StatusType.DISABLED) {
    throw new UserDisabledException();
  }

  if (
    user.role === RoleType.CLIENT &&
    user.companyRole === CompanyRoleType.REGULAR &&
    user.userToLocations.length === 0
  ) {
    throw new NoLocationAssignedException();
  }
}

export function validateServiceTypeAuth(user: UserEntity): void {
  if (user?.status === StatusType.DISABLED) {
    throw new UserDisabledException();
  }

  const isAdmin = [CompanyRoleType.ADMIN, RoleType.ADMIN].some(
    (userRole) => (user?.companyRole && userRole.includes(user?.companyRole)) || userRole.includes(user?.role),
  );

  if (!isAdmin) {
    throw new BadRequestException('Only admin can edit transaction type');
  }
}
