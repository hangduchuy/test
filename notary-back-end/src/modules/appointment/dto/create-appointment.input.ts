import { ScheduledNotaryType } from '@common/constants/transaction.constant';
import { IAddress } from '@interfaces/IAddress';
import { IShippingOptions } from '@interfaces/IAppointment';
import { Field, GraphQLISODateTime, InputType, Int } from '@nestjs/graphql';
import {
  ArrayNotEmpty,
  ArrayUnique,
  IsArray,
  IsInt,
  IsNotEmptyObject,
  IsOptional,
  IsPositive,
  IsString,
  IsUUID,
  ValidateIf,
} from 'class-validator';
import { GraphQLJSONObject } from 'graphql-type-json';

@InputType()
export class CreateAppointmentInput {
  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  description?: string;

  @Field(() => ScheduledNotaryType, { nullable: true, defaultValue: ScheduledNotaryType.IN_PERSON })
  type: ScheduledNotaryType = ScheduledNotaryType.IN_PERSON;

  @Field(() => [String])
  @IsArray()
  @ArrayNotEmpty()
  @ArrayUnique()
  @IsUUID(4, { each: true })
  signatoryIds: string[];

  @Field(() => Boolean, { nullable: true })
  isSignatoryCreated?: boolean;

  @Field({ nullable: true })
  @ValidateIf((payload: CreateAppointmentInput) => payload.isSignatoryCreated === true || !!payload.transactionTypeId)
  @IsUUID()
  transactionTypeId?: string;

  @Field(() => GraphQLISODateTime)
  date: Date;

  @Field(() => GraphQLJSONObject)
  @IsNotEmptyObject()
  address: IAddress;

  @Field(() => String, { nullable: true })
  @ValidateIf((payload: CreateAppointmentInput) => !payload.isSignatoryCreated || !!payload.transactionId)
  @IsUUID()
  transactionId?: string;

  @Field(() => [String], { nullable: true })
  @IsOptional()
  @IsUUID(4, { each: true })
  fileIds?: string[];

  @Field(() => GraphQLJSONObject, { nullable: true })
  shippingOptions?: IShippingOptions;

  @Field({ nullable: true })
  autoGenShippingLabel?: boolean;

  @Field(() => Int, { nullable: true })
  @ValidateIf((payload: CreateAppointmentInput) => payload.isSignatoryCreated === true || !!payload.notaryOffer)
  @IsInt()
  @IsPositive()
  notaryOffer?: number;
}
