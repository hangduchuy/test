import type { ScheduledNotaryType } from 'services/graphql/_generated_/hooks-types';

import type { ICompany } from './company';
import type { IUser } from './user';

export interface IClientFee {
  clientInPersonFee: number;
  clientRONFee: number;
}
export interface INotaryGet {
  notaryGetInPerson: number;
  notaryGetRON: number;
}
export interface ITransactionPrice extends Partial<IClientFee>, Partial<INotaryGet> {
  notaryFeePercentage?: number;
}

export interface IPriceSettings {
  id: string;
  priceInPerson?: number;
  priceRON?: number;
  clientInPersonFee?: number;
  clientRONFee?: number;
  notaryGetInPerson?: number;
  notaryGetRON?: number;
  notary: IUser;
  company: ICompany;
}

interface IAppointmentTypeConfiguration {
  duration: number;
}

export type IAppointmentTypeWithConfigurations = Partial<Record<ScheduledNotaryType, IAppointmentTypeConfiguration>>;

export interface ITransactionType {
  id: string;
  name: string;
  description: string;
  defaultPrice: ITransactionPrice;
  serviceType?: IService;
  configs?: IAppointmentTypeWithConfigurations;
}
export interface IServicePrice {
  clientInPersonFee: number;
  clientRONFee: number;
  notaryFeePercentage: number;
}

export interface IService {
  id: string;
  name: string;
  description: string;
  transactionTypesByClientCompany: ITransactionType[];
  transactionTypes: ITransactionType[];
  defaultPrice: IServicePrice;
}
