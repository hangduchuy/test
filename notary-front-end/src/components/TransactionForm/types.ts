import type { DeepPartial } from '@apollo/client/utilities';
import type { IServiceType, ITransactionType } from 'services/graphql/_generated_/hooks-types';
import type { GeneralFunction } from 'types/common';
import type { ITransactionModalLocation } from 'types/location';
import type { INotaryOffer, Price } from 'types/price';
import type { ITransactionPrice } from 'types/services';
import type { IAddress, ITransaction } from 'types/transaction';
import type { IUser } from 'types/user';

interface IFormTransactionType extends Pick<ITransactionType, 'id'> {
  name?: string;
  config?: Record<string, unknown>;
  defaultPrice?: ITransactionPrice;
}

export type ICommonTransactionFormFieldsProps = {
  serviceTypesData?: (Partial<Omit<IServiceType, 'transactionTypesByClientCompany'>> & {
    transactionTypesByClientCompany: (Pick<ITransactionType, 'id' | 'name'> & DeepPartial<ITransactionType>)[];
  })[];
  transactionTypes?: IFormTransactionType[] | undefined;
  mainLocation: ITransactionModalLocation | undefined;
  locations: ITransactionModalLocation[] | undefined;
  selectedTransactionTypeState?: IFormTransactionType | undefined;
  setSelectedTransactionTypeState?: React.Dispatch<React.SetStateAction<IFormTransactionType | undefined>>;
};

export interface TransactionFormFinalValues {
  transactionType: string;
  reference: string;
  description: string;
  location: string;
  returnShippingAddress?: IAddress;
  requiredScanDoc: boolean;
  notaryOffer: number;
  assigners: {
    id: string;
  }[];
}

// IAddress is for Completed Return Document Address, group the IAddress fields when mutating
export interface TransactionFormikValues
  extends IAddress,
    Omit<TransactionFormFinalValues, 'returnShippingAddress' | 'assigners'> {
  assigners: string[];
  brokerPrice: number; // just for show info
  useDefaultLocation: boolean;
}

type IEditFormTransaction = Pick<ITransaction, 'id' | 'reference' | 'description' | 'requiredScanDoc' | 'location'> & {
  returnShippingAddress?: Record<string, any> | IAddress;
  transactionType: Pick<ITransactionType, 'id'>;
  price?: Pick<Price, 'id'> & Partial<INotaryOffer>;
  assigners: Pick<IUser, 'id'>[];
};

export interface IEditTransactionFormProps {
  closeForm: GeneralFunction;
  onSubmit?: GeneralFunction;
  transaction?: IEditFormTransaction;
  selectedTransactionType?: IFormTransactionType;
  callbacks?: { onSuccess?: GeneralFunction; onError?: GeneralFunction; finally?: GeneralFunction };
  loading?: boolean;
  locations?: ITransactionModalLocation[];
  transactionTypes?: IFormTransactionType[];
  fetchNextPageLocationData?: GeneralFunction;
}
