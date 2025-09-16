'use strict';

import type { PaymentMethod } from '@common/constants/payment.constants';
import { AbstractDto } from '@common/dto/AbstractDto';
import type PaymentEntity from '@modules/payment/payment.entity';

export default class PaymentDto extends AbstractDto {
  method: PaymentMethod;

  reference: string;

  amount: number;

  invoice: string;

  constructor(payment: PaymentEntity) {
    super(payment);
    this.method = payment.method;
    this.reference = payment.reference;
    this.amount = payment.amount;
    this.invoice = payment.invoice;
  }
}
