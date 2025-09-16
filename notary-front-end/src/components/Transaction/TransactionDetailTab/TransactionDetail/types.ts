import type { ReactNode } from 'react';
import type { ITransaction, ITransactionType } from 'services/graphql/_generated_/hooks-types';
import type { ILocation } from 'types/location';
import type { ICommonUser } from 'types/user';

export type GeneralInformationItemProps = {
  title: string;
  value: string | ReactNode;
  className?: string;
};

export type GeneralInformationTransaction = Pick<
  ITransaction,
  'id' | 'reference' | 'requiredScanDoc' | 'clientFee' | 'returnShippingAddress' | 'description'
> & {
  assigners?: ICommonUser[];
  createdBy?: ICommonUser;
  transactionType?: Pick<ITransactionType, 'id' | 'name'>;
  location?: ILocation;
};
