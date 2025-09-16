import type { ICompany } from 'types/company';
import type { ILocation, IUsersLocations } from 'types/location';
import type { CompanyRoleEnum, IFileType, IPaymentAddress, IUserAddress, RoleEnum, UserStatusEnum } from 'types/user';

type AvatarType = Pick<IFileType, 'pipeFrom' | 'thumbnailPipeFrom'>;

export interface UserState {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  address1: string | null;
  address2: string | null;
  city: string | null;
  createdAt: Date | string;
  paymentAddress: string | IPaymentAddress | null;
  paymentDetail: string | null;
  role?: RoleEnum;
  state: string | null;
  status?: UserStatusEnum;
  updatedAt: Date | string | null;
  zip: string | null;
  avatar: AvatarType | null;
  shippingAddress: string | null;
  docShippingAddress: string | IUserAddress | null;
  company?: ICompany;
  companyRole?: CompanyRoleEnum;
  usersLocations?: IUsersLocations[];
  mainLocation?: ILocation;
  ableScanDoc?: boolean;
}

export interface FetchUserPayload {
  id?: string;
  email?: string;
}

export type FetchCurrentUserSuccessPayload = Partial<UserState>;
