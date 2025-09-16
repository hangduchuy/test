'use strict';
import type { ScheduledNotaryType, SignatoryType } from '@common/constants/transaction.constant';
import type { IAddress } from '@interfaces/IAddress';
import type TransactionEntity from '@modules/transaction/transaction.entity';
export interface ISignatory {
  id: string;
  type: SignatoryType;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: IAddress;
}

export interface IScheduledNotary {
  type: ScheduledNotaryType;
  signatories: string[];
  date: Date;
  address: IAddress;
}

export interface ITransactionQuerySQL {
  select?: string;
  count?: string;
  joinSum?: string;
  joinAssigners?: string;
  joinAppointment?: string;
  joinCreatedBy?: string;
  query?: string;
  filters?: string;
  companyFilter?: string;
  withoutNotary?: string;
  orderAssigners?: string;
  orderCreatedBy?: string;
  orderSum?: string;
  orderCommon?: string;
  take?: string;
  skip?: string;
  filterMultipleAssigners?: string;
  filterMultipleCreatedBy?: string;
  filterMultipleAssignersCreatedBy?: string;
  filterLocations?: string;
}

export type TransactionRelationKey =
  | keyof Pick<
      TransactionEntity,
      'createdBy' | 'appointments' | 'assigners' | 'documents' | 'invoice' | 'location' | 'signatories' | 'price'
    >
  | 'appointmentAssignment';
