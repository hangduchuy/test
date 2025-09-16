import type { ReactElement } from 'react';
import type { GeneralFunction } from 'types/common';
import type { IAddress } from 'types/transaction';
import type { IUser } from 'types/user';

export interface IUsersLocations {
  id: string;
  manageUsersPermission: boolean;
  manageLocationsPermission: boolean;
  clientPermission: boolean;
  location: ILocation;
  user: IUser;
}

export interface IUsersLocationsInput {
  manageUsersPermission: boolean;
  manageLocationsPermission: boolean;
  clientPermission: boolean;
  location?: ILocation;
  user: string;
}

export interface ILocation {
  id: string;
  name?: string;
  number?: string;
  address?: IAddress;
  usersLocations?: IUsersLocations[];
  returnShippingAccount?: {
    accountNo: string;
  };
}

export type ITransactionModalLocation = Pick<ILocation, 'id' | 'name' | 'address'>;

export enum LocationRole {
  NONE = 'none',
  LOCATION_ADMIN = 'locationAdmin',
  EMPLOYEE = 'employee',
}
export interface ILocationFormProps {
  location?: ILocation;
  closeModal: GeneralFunction;
  refetchLocation?: GeneralFunction;
}

export interface IAssignLocationRoleTwoColumnMapper<T = any> {
  rightColumnMapper: (v: T) => { component: string | ReactElement; className?: string; disableRow?: boolean };
  leftColumnMapper: (v: T) => { component: string | ReactElement; className?: string; disableRow?: boolean };
}

export interface ILocationTableMapper extends Partial<IAddress> {
  key: string;
  location: ILocation;
  address?: string;
  number?: string;
  name?: string;
  fullAddress?: string;
}
