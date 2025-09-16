import type { IAssignment } from './appointmentAssignments';
import type { IAppointment } from './appointments';
import type { ITransaction } from './transaction';

export interface INotaryOffer {
  notaryInPersonOffer: number;
  notaryRONOffer: number;
}

export interface ISystemFee {
  systemInPersonFee: number;
  systemRONFee: number;
}
export interface Price extends INotaryOffer, ISystemFee {
  id: string;
  notaryFeePercentage: number;
  transaction?: ITransaction;
  appointment?: IAppointment;
  assignment?: IAssignment;
}
export interface Fee extends Pick<Price, 'notaryFeePercentage'> {
  systemFee: number;
  notaryFee: number;
}
export interface PriceInvoice {
  clientTotalFee: number;
  appIncome: number;
  notaryIncome: number;
}

export interface DisplayPrice extends Omit<Fee, 'notaryFee'>, PriceInvoice {
  notaryPrice: number;
  originNotaryPrice: number;
  originTotalFee: number;
  appChargedFromNotary: number;
}
