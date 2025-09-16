import type { GeneralFunction } from 'types/common';
import type { ICompany } from 'types/company';
import type { IInvoice } from 'types/invoice';
import type { IUser } from 'types/user';

export interface IInvoicePaymentProps {
  invoice?: IInvoice;
  invoiceTargetNotary?: IUser;
  invoiceTargetCompany?: ICompany;
  refetch?: GeneralFunction;
}
