import type { GeneralFunction } from 'types/common';
import type { ILocation } from 'types/location';
import type { IPriceSettings, IService } from 'types/services';
import type { IAddress } from 'types/transaction';
import type { IFileType } from 'types/user';

export interface ICompany {
  name: string;
  id: string;
  address: IAddress;
  avatar: IFileType;
  locations: ILocation[];
  serviceTypes: IService[];
  total: number;
  paid: number;
  balance: number;
  appointmentCount: number;
  specificPrices: IPriceSettings[];
}

export interface ICompanyTabProps {
  refetchCompanyData?: GeneralFunction;
  btnContainerQuerySelector?: string;
  company?: Partial<ICompany>;
}
