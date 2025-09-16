import type { IGetDetailTransactionQuery, ITransactionType } from 'services/graphql/_generated_/hooks-types';
import type { ILocation } from 'types/location';
import type { Price } from 'types/price';

export type ITransactionForTransactionDetail = IGetDetailTransactionQuery['getOneTransaction'] & {
  location?: ILocation;
};

export type IModalTransaction = {
  id: string;
  reference: string;
  description: string;
  transactionType: ITransactionType;
  requiredScanDoc: boolean;
  assigners: {
    id: string;
  }[];
  price: Partial<Price>;
  location?: {
    id: string;
  };
  returnShippingAddress?: Record<string, any>;
};
