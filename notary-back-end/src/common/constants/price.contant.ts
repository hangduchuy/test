import type PriceDto from '@modules/price/dto/PriceDto';

type CommonFields = 'createdAt' | 'updatedAt' | 'id';
export type OnlyPrice = Omit<PriceDto, 'transaction' | 'appointment' | CommonFields>;

export interface IGeneralPrice {
  notaryOffer: number;
  systemFee: number;
  notaryFeePercentage: number;
}

export interface IFee {
  clientFee: number;
  notaryGet: number;
}
