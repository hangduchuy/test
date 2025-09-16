import type { InvoiceType } from '@common/constants/invoice.constant';

export interface ISummaryPriceQuerySQL {
  invoiceType?: InvoiceType;
  targetIds?: string;
}
