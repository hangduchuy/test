import type {
  IGetTransactionsQuery,
  IGetTransactionTableAppointmentsQuery,
} from 'services/graphql/_generated_/hooks-types';
import type { IAssignment } from 'types/appointmentAssignments';
import type { IAppointment } from 'types/appointments';
import type { GeneralFunction } from 'types/common';
import type { ITransaction } from 'types/transaction';
import type { IUser } from 'types/user';
import type { ExactDataType } from 'utils/types';

export interface ITransactionListProps {
  loading?: boolean;
  transactions?: ITransaction[];
  meta?: any;
  onChangePage?: GeneralFunction;
  defaultPage?: number;
}

export interface ISignatoriesForTable {
  firstSigName: string;
  countLeft: number;
}

export type ITransactionTable = ExactDataType<IGetTransactionsQuery['getTransactions']>;
export interface ITransactionListTableProps
  extends Pick<ITransactionTable, 'reference' | 'status' | 'assigners' | 'description'> {
  key: string;
  fee: string | number;
  appointmentCount: number;
  createdBy: string;
}

export type INestedAppointments = ExactDataType<IGetTransactionTableAppointmentsQuery['findAppointmentEntity']>;

export type ICompactAssignment = Pick<IAssignment, 'id' | 'status'>;
export type ICompactUser = Pick<IUser, 'id' | 'firstName' | 'lastName'>;
export type ICompactUserWithAvatar = ICompactUser & Pick<IUser, 'avatar'>;

export interface ICompactAppointment extends Pick<IAppointment, 'address' | 'duration' | 'date' | 'status' | 'type'> {
  assignedSignatories: ICompactUser[];
  assignments: ICompactAssignment[];
  notary: ICompactUserWithAvatar;
}

export interface ICompactTransaction
  extends Pick<ITransaction, 'id' | 'status' | 'reference' | 'description' | 'clientFee'> {
  createdBy: ICompactUser;
  assigners: ICompactUser[];
  assignedAppointmentSignatories: ICompactUser[];
  appointments: ICompactAppointment[];
}
