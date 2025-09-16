'use strict';

import type { AssignmentStatus } from '@common/constants/assignment.constant';
import { AbstractDto } from '@common/dto/AbstractDto';
import type PriceDto from '@modules/price/dto/PriceDto';

import type AssignmentEntity from '../assignment.entity';

export default class AssignmentDto extends AbstractDto {
  status: AssignmentStatus;

  notary: string;

  appointment: string;

  price: PriceDto;

  constructor(assignment: AssignmentEntity) {
    super(assignment);
    this.status = assignment.status;
    this.notary = assignment.notary;
    this.appointment = assignment.appointment;
    this.price = assignment.price;
  }
}
