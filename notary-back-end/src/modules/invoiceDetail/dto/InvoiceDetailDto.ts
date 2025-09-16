'use strict';

import { AbstractDto } from '@common/dto/AbstractDto';

import type InvoiceDetailEntity from '../invoiceDetail.entity';

export default class InvoiceDetailDto extends AbstractDto {
  invoice: string;

  appointment: string;

  fee: number;

  constructor(invoiceDetail: InvoiceDetailEntity) {
    super(invoiceDetail);
    this.invoice = invoiceDetail.invoice;
    this.appointment = invoiceDetail.appointment;
    this.fee = invoiceDetail.fee;
  }
}
