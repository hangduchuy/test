import type { ITransactionForTransactionDetail } from 'components/Transaction/types';
import type { ITransaction as IMainTransaction, TransactionStatusEnum } from 'services/graphql/_generated_/hooks-types';
import { ScheduledNotaryType } from 'services/graphql/_generated_/hooks-types';
import type { IAppointment, ShippingServiceType } from 'types/appointments';
import type { GeneralFunction } from 'types/common';
import type { IDocument, IFile } from 'types/file';
import type { ILocation } from 'types/location';
import type { IChatRoom } from 'types/messages';
import type { IPayment } from 'types/payment';
import type { ITransactionType } from 'types/services';
import type { IContactType, IFileType, IUser } from 'types/user';

import type { Price } from './price';

export enum SignatoryType {
  BUYER = 'BUYER',
  SELLER = 'SELLER',
}

export const appointmentTypeOptionsArray = [
  {
    label: 'In Person',
    value: ScheduledNotaryType.IN_PERSON,
  },
  {
    label: 'RON',
    value: ScheduledNotaryType.RON,
  },
];

export interface IAddress {
  address1: string;
  address2: string | undefined;
  city: string;
  state: string;
  zip: string;
  coordinate?: any[];
}

export interface ISignatory {
  type: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  zip: string;
  id: string;
  contacts: IContactType[];
}

export interface ITransaction {
  id: string;
  status: TransactionStatusEnum;
  reference: string;
  description: string;
  createdAt: string;
  appointments?: IAppointment[];
  assignedAppointmentSignatories: ISignatory[];
  createdBy: IUser;
  isPaid: boolean;
  notary?: IUser;
  requestedNotary?: IUser[];
  transactionType: ITransactionType;
  clientFee: number;
  notaryGet: number;
  payment?: IPayment[];
  documents?: IDocument[];
  assigners: IUser[];
  location?: ILocation;
  requiredScanDoc?: boolean;
  returnShippingAddress?: IAddress;
  price?: Price;
  signatories?: ISignatory[];
}

export interface ISignatoryInputProps {
  type: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  zip: string;
  id: string;
  contacts: IContactType[];
  avatar?: IFileType;
}

export type IMinimalSignatoryInputProps = Pick<ISignatoryInputProps, 'firstName' | 'lastName' | 'email' | 'phone'>;

export interface INotaryAppointmentInputProps {
  type: ScheduledNotaryType;
  date: string;
  signedTime: string;
  transactionId: string;
  address1: string;
  address2?: string | undefined;
  city: string;
  state: string;
  zip: string;
  signatoryIds: string[];
  notary: IUser[];
  duration: number | string;
  fileIds?: string[];
  description?: string;
  autoGenShippingLabel?: boolean;
  labelFiles?: IFile[];
  latitude?: number;
  longtitude?: number;
  shippingServiceType?: ShippingServiceType;
  transactionType?: ITransactionType;
}

export type ICommonTransactionTabProps = {
  isTransactionLoading?: boolean;
  transaction?: ITransactionForTransactionDetail;
  refetchTransaction?: GeneralFunction;
  refetchChatRoomData?: GeneralFunction;
};

export type ITransactionTabsProps = ICommonTransactionTabProps & {
  userPermittedLocationsData?: ILocation[];
  transactionTypes?: ITransactionType[];
  isUserLoading?: boolean;
  isLocationLoading?: boolean;
  chatRoomData?: IChatRoom[];
  isChatRoomLoading?: boolean;
  totalUnreadMessages?: number;
  fetchNextPageLocationData?: GeneralFunction;
};

export enum ModalTypeEnum {
  TRANSACTION_FORM = 'transaction-form',
  NOTARY = 'notary',

  ADD_NOTARY_APPOINTMENT = 'addNotaryAppointment',
  EDIT_NOTARY_APPOINTMENT = 'editNotaryAppointment',
  DELETE_NOTARY_APPOINTMENT = 'deleteNotaryAppointment',
  ADD_DOCUMENT = 'addDocument',
  EDIT_DOCUMENT = 'editDocument',
  DELETE_DOCUMENT = 'deleteDocument',
  ASSIGN_TRANSACTION = 'assign-transaction',
  CHANGE_LOCATION = 'changeLocation',
  VOTE_USER = 'vote-user',
  VIEW_INFORMATION = 'view-information',

  ADD_SIGNATORY = 'addSignatory',
  EDIT_SIGNATORY = 'editSignatory',
  DELETE_SIGNATORY = 'deleteSignatory',
  VIEW_AND_ADD_SIGNATORY = 'viewAndAddSignatory',
}
export type ModalType = `${ModalTypeEnum}`;

export interface TransactionPageProps {
  data?: ITransaction;
  transactionTypesData?: ITransactionType[];
  transactionTypeLoading?: boolean;
  userPermittedLocationsData?: ILocation[];
  refetchTransactionData?: GeneralFunction;
  callbackOnSuccess?: GeneralFunction;
  callbackOnFailure?: GeneralFunction;
  fetchNextPageLocationData?: GeneralFunction;
}

export type IBaseTransaction = Pick<
  IMainTransaction,
  'id' | 'createdAt' | 'status' | 'reference' | 'description' | 'requiredScanDoc' | 'isPaid'
>;

export type ITransactionReturnShipping = Pick<
  IMainTransaction,
  'returnShippingAccount' | 'returnShippingAddress' | 'returnShippingNumber'
>;

export type ITransactionFee = Pick<IMainTransaction, 'notaryGet' | 'clientFee'>;
