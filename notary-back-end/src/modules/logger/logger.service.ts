import { AbstractService } from '@common/abstract.service';
import { FORMAT_DATE, FORMAT_TIME_12 } from '@common/constants/date';
import { LogSubTypeEnum, LogTypeEnum } from '@common/constants/logger.constant';
import { formatArrayNames } from '@common/utils';
import { formatAddress } from '@common/utils/address';
import { logEvent } from '@common/utils/logger.utils';
import { getCurrentUser } from '@common/utils/request-context';
import { pluralizeString } from '@common/utils/string.utils';
import AppointmentEntity from '@modules/appointment/appointment.entity';
import AssignmentEntity from '@modules/assignment/assignment.entity';
import FileEntity from '@modules/file/file.entity';
import NegotiationEntity from '@modules/negotiation/negotiation.entity';
import TransactionEntity from '@modules/transaction/transaction.entity';
import { UserEntity } from '@modules/user/user.entity';
import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { validate } from 'class-validator';
import moment from 'moment';
import { MyConfigService } from 'src/myConfigService/myConfig.service';
import { DeepPartial, Repository } from 'typeorm';

import LoggerEntity from './logger.entity';

const formatAppointment = ({
  appointment,
  uppercase,
}: {
  appointment?: AppointmentEntity;
  uppercase: boolean;
}): string => {
  const signatoryNames = formatArrayNames(appointment?.signatories?.map((signatory) => signatory.fullName) as any);
  const appointmentTime = moment(appointment?.date);
  const formattedDate = appointmentTime.format(FORMAT_DATE);
  const formattedTime = appointmentTime.format(FORMAT_TIME_12);
  const appointmentType = uppercase ? 'Appointment' : 'appointment';
  const signatoryFormat = pluralizeString('signatory', appointment?.signatories?.length as any);

  return `${appointmentType} ${formattedDate} at ${formattedTime} with ${signatoryFormat} ${signatoryNames}`;
};

@Injectable()
export default class LoggerService extends AbstractService<LoggerEntity> {
  constructor(
    @InjectRepository(LoggerEntity)
    private readonly _loggerRepository: Repository<LoggerEntity>,
    private readonly myConfigService: MyConfigService,
  ) {
    super(_loggerRepository);
  }

  public verifyAccess = (username = '', password = ''): boolean =>
    username === this.myConfigService.data.logger.username && password === this.myConfigService.data.logger.password;

  public generateActivityMessage = ({
    currentAppointment,
    currentTransaction,
    editedAppointment,
    negotiation,
    files,
    subType,
    client,
  }: {
    currentAppointment?: AppointmentEntity;
    currentTransaction?: TransactionEntity;
    editedAppointment?: AppointmentEntity;
    editedTransaction?: TransactionEntity;
    assignment?: AssignmentEntity;
    negotiation?: NegotiationEntity;
    files?: FileEntity[];
    client?: UserEntity;
    subType: LogSubTypeEnum;
  }): string => {
    const user = client || getCurrentUser();
    let message = '';
    switch (subType) {
      case LogSubTypeEnum.CREATE_APPOINTMENT:
        message = `${formatAppointment({
          appointment: currentAppointment,
          uppercase: true,
        })} at address ${formatAddress(currentAppointment?.address)}`;
        break;
      case LogSubTypeEnum.CHANGE_APPOINTMENT_TIME:
        message = `${formatAppointment({
          appointment: currentAppointment,
          uppercase: true,
        })} time changed to ${moment((editedAppointment as any).date).format('h:mm:ss a')}`;
        break;
      case LogSubTypeEnum.CREATE_TRANSACTION:
        message = `Transaction ${currentTransaction?.reference} created`;
        break;
      case LogSubTypeEnum.CHANGE_TRANSACTION_TYPE:
        message = 'Transaction type changed';
        break;
      case LogSubTypeEnum.CANCEL_TRANSACTION:
        message = 'Transaction cancelled';
        break;
      case LogSubTypeEnum.ADD_DOC_TRANSACTION:
        message = `${pluralizeString('File', (files as any).length)} ${formatArrayNames(
          (files as any).map((f: any) => f.name),
        )} added to transaction`;
        break;
      case LogSubTypeEnum.DELETE_DOC_TRANSACTION:
        message = `${pluralizeString('File', (files as any).length)} ${formatArrayNames(
          (files as any).map((f: any) => f.name),
        )} removed from transaction`;
        break;
      case LogSubTypeEnum.LINK_DOC_APPOINTMENT:
        message = `${pluralizeString('File', (files as any).length)} ${formatArrayNames(
          (files as any).map((f: any) => f.name),
        )} linked to ${formatAppointment({
          appointment: currentAppointment,
          uppercase: false,
        })}`;
        break;
      case LogSubTypeEnum.UNLINK_DOC_APPOINTMENT:
        message = `${pluralizeString('File', (files as any).length)} ${formatArrayNames(
          (files as any).map((f: any) => f.name),
        )} un-linked from ${formatAppointment({
          appointment: currentAppointment,
          uppercase: false,
        })}`;
        break;
      case LogSubTypeEnum.ACCEPT_APPOINTMENT:
        message = `Notary ${user!.fullName} accepted ${formatAppointment({
          appointment: currentAppointment,
          uppercase: false,
        })}`;
        break;
      case LogSubTypeEnum.REJECT_APPOINTMENT:
        message = `Notary ${user!.fullName} rejected ${formatAppointment({
          appointment: currentAppointment,
          uppercase: false,
        })}${negotiation && `because of the reason: "${negotiation.message}"`}`;
        break;

      case LogSubTypeEnum.NEGOTIATE_APPOINTMENT:
        message = `Notary ${user!.fullName} requested a negotiation regarding the fee for the ${formatAppointment({
          appointment: currentAppointment,
          uppercase: false,
        })}, with a proposed fee of $${negotiation!.desiredPrice}`;
        break;
      case LogSubTypeEnum.DELETE_APPOINTMENT:
        message = `${formatAppointment({
          appointment: currentAppointment,
          uppercase: true,
        })} deleted`;
        break;
      case LogSubTypeEnum.CANCEL_APPOINTMENT:
        message = `${formatAppointment({
          appointment: currentAppointment,
          uppercase: true,
        })} cancelled`;
        break;
      case LogSubTypeEnum.DOWNLOAD_FILE:
        message = `${user!.fullName} downloaded ${pluralizeString('file', files!.length)} ${formatArrayNames(
          files!.map((f) => f.name),
        )}`;
        break;
      case LogSubTypeEnum.UPLOAD_FILE:
        message = `${user!.fullName} uploaded ${pluralizeString('file', files!.length)} ${formatArrayNames(
          files!.map((f) => f.name),
        )}`;
        break;
      default:
        message = 'None';
    }
    return message;
  };

  public async create(doc: DeepPartial<LoggerEntity>): Promise<LoggerEntity> {
    const saveEntity = this.repository.create(doc);

    const errors = await validate(saveEntity);
    if (errors.length) {
      throw new BadRequestException(JSON.stringify(errors[0].constraints));
    }

    const log = await this.repository.save(saveEntity as any);

    if (log.type === LogTypeEnum.DOCUMENT) {
      logEvent.emit('document-data', log);
    }

    return log;
  }

  public async createMany(docs: LoggerEntity[]): Promise<LoggerEntity[]> {
    return Promise.all(docs.map((doc) => this.create(doc as any)));
  }
}
