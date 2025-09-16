import type { IAppointment } from 'types/appointments';
import type { GeneralFunction } from 'types/common';
import type { ICompany } from 'types/company';
import type { IPayment } from 'types/payment';
import type { ITransaction } from 'types/transaction';
import type { IUser } from 'types/user';

export enum InvoiceType {
  PAY_NOTARY = 'PAY_NOTARY',
  CLIENT_PAY = 'CLIENT_PAY',
}

export interface IInvoiceDetail {
  id: string;
  createdAt: string;
  fee: number;
  appointment: IAppointment;
}

export interface IInvoice {
  id: string;
  createdAt: string;
  type: InvoiceType;
  invoiceId: string;
  paid: number;
  total: number;
  balance: number;
  payments: IPayment[];
  invoiceDetails: IInvoiceDetail[];
  transaction: ITransaction;
  notary: IUser;
  company: ICompany;
}

export interface IInvoiceTableProps {
  setRefetchInvoice?: GeneralFunction;
  userData?: IUser;
  loading?: boolean;
  refetchUserData?: GeneralFunction;
  companyData?: ICompany;
}

export interface IInvoiceSummaryProps {
  userData?: IUser;
  companyData?: ICompany;
  className?: string;
  refetchInvoice?: GeneralFunction;
}
