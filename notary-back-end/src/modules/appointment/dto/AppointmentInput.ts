import { AppointmentDocumentStatus, AppointmentStatus, AutoAssignStatus } from '@common/constants/appointment.constant';
import { ScheduledNotaryType } from '@common/constants/transaction.constant';
import AbstractInput from '@common/dto/AbstractInput';
import { IAddress } from '@interfaces/IAddress';
import { IShippingOptions } from '@interfaces/IAppointment';
import FileEntity from '@modules/file/file.entity';
import { Field, GraphQLISODateTime, InputType } from '@nestjs/graphql';
import { Transform } from 'class-transformer';
import GraphQLJSON, { GraphQLJSONObject } from 'graphql-type-json';

@InputType('AppointmentInput')
export default class AppointmentInput extends AbstractInput {
  @Field(() => AppointmentStatus, { nullable: true })
  status: AppointmentStatus;

  @Field(() => ScheduledNotaryType, { nullable: true })
  type: ScheduledNotaryType;

  @Field(() => GraphQLJSON, { nullable: true })
  signatoryIds?: string[];

  @Field({ nullable: true })
  autoAssignStatus?: AutoAssignStatus;

  @Field({ nullable: true })
  signatoryTransactionType?: string;

  @Field(() => GraphQLISODateTime, { nullable: true })
  date: Date;

  @Field(() => GraphQLJSONObject, { nullable: true })
  address: IAddress;

  @Field({ nullable: true })
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      const val = parseFloat(value);
      if (isNaN(val)) {
        return value; // leave as-is, validation will fail on IsNumber
      }
      return val * 3600;
    }
    return value;
  })
  duration: number;

  @Field({ nullable: true })
  transaction?: string;

  @Field(() => [String], { nullable: true, name: 'fileIds' }) // common
  fileIds: string[];

  @Field(() => [String], { nullable: true, name: 'scannedFileIds' }) // scanned
  scannedFileIds: string[];

  @Field(() => [String], { nullable: true, name: 'labelFileIds' }) // label
  labelFileIds: string[];

  files: FileEntity[];

  @Field({ nullable: true })
  description?: string;

  chatRoom?: unknown;

  @Field(() => AppointmentDocumentStatus, { nullable: true })
  documentStatus?: AppointmentDocumentStatus;

  @Field({ nullable: true })
  autoGenShippingLabel?: boolean;

  @Field(() => GraphQLJSONObject, { nullable: true })
  shippingOptions?: IShippingOptions;

  notary?: string;

  @Field({ nullable: true })
  notaryOffer?: number;
}
