'use strict';

import type { InvoiceType } from '@common/constants/invoice.constant';
import { AbstractDto } from '@common/dto/AbstractDto';
import type InvoiceDetailDto from '@modules/invoiceDetail/dto/InvoiceDetailDto';
import type PaymentDto from '@modules/payment/dto/PaymentDto';

import type InvoiceEntity from '../invoice.entity';

export default class InvoiceDto extends AbstractDto {
  type: InvoiceType;

  transaction: string;

  payments: PaymentDto[];

  invoiceDetails: InvoiceDetailDto[];

  invoiceId: string;

  paid: number;

  total: number;

  balance: number;

  numAppointments: number;

  company: unknown;

  notary: unknown;

  constructor(invoice: InvoiceEntity) {
    super(invoice);

    this.type = invoice.type;
    this.transaction = invoice.transaction;
    this.payments = invoice.payments;
    this.invoiceDetails = invoice.invoiceDetails;
    this.invoiceId = invoice.invoiceId;
    this.paid = invoice.paid;
    this.total = invoice.total;
    this.balance = invoice.balance;
    this.numAppointments = invoice.numAppointments;
    this.company = invoice.company;
    this.notary = invoice.notary;
  }
}
