import capitalize from 'lodash/capitalize';
import get from 'lodash/get';
import type { IUser } from 'types/user';
import { CompanyRoleEnum, RoleEnum } from 'types/user';

export type TagProps = {
  color: string;
  text: string;
};
// vcl
export const getRoleTagProps = (role?: RoleEnum | CompanyRoleEnum): TagProps => {
  switch (role) {
    case RoleEnum.ADMIN:
      return { color: 'volcano', text: 'Admin' };
    case RoleEnum.NOTARY:
      return { color: 'cyan', text: 'Notary' };
    case RoleEnum.SIGNATORY:
      return { color: 'green', text: 'Signatory' };

    case RoleEnum.CLIENT:
    case CompanyRoleEnum.REGULAR:
      return { color: 'purple', text: capitalize(role) };
    default:
      throw new Error('Invalid role');
  }
};

export const getPhoneNumber = (user: IUser): number | null => get(user, ['contacts', '0', 'number'], null);
