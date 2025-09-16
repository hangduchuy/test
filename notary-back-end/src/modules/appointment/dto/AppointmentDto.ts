'use strict';

import type {
  AppointmentDocumentStatus,
  AppointmentStatus,
  AutoAssignStatus,
} from '@common/constants/appointment.constant';
import type { ScheduledNotaryType } from '@common/constants/transaction.constant';
import { AbstractDto } from '@common/dto/AbstractDto';
import type { IAddress } from '@interfaces/IAddress';
import type { IShippingOptions } from '@interfaces/IAppointment';
import type FileDto from '@modules/file/dto/FileDto';
import FileEntity from '@modules/file/file.entity';
import type PriceDto from '@modules/price/dto/PriceDto';

import type AppointmentEntity from '../appointment.entity';

export default class AppointmentDto extends AbstractDto {
  status: AppointmentStatus;

  type: ScheduledNotaryType;

  signatoryTransactionType?: string;

  autoAssignStatus?: AutoAssignStatus;

  date: Date;

  address: IAddress;

  duration: number;

  notary: string;

  transaction: string;

  distance: number;

  files: FileDto[];

  description: string;

  chatRoom: unknown;

  documentStatus: AppointmentDocumentStatus;

  autoGenShippingLabel: boolean;

  shippingOptions?: IShippingOptions;

  price: PriceDto;

  constructor(appointment: AppointmentEntity) {
    super(appointment);
    this.status = appointment.status;
    this.type = appointment.type;
    this.date = appointment.date;
    this.address = appointment.address;
    this.duration = appointment.duration;
    this.notary = appointment.notary;
    this.transaction = appointment.transaction;
    this.distance = appointment.distance;
    this.files = appointment.files instanceof FileEntity ? appointment.files : [];
    this.description = appointment.description;
    this.chatRoom = appointment.chatRoom;
    this.documentStatus = appointment.documentStatus;
    this.autoGenShippingLabel = appointment.autoGenShippingLabel;
    this.shippingOptions = appointment.shippingOptions;
    this.signatoryTransactionType = appointment.signatoryTransactionType;
    this.autoAssignStatus = appointment?.autoAssignStatus;
    this.price = appointment.price;
  }
}
