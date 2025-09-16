import { ScheduledNotaryType } from '@common/constants/transaction.constant';
import AbstractArgs from '@common/dto/AbstractArgs';
import { ArgsType, Field } from '@nestjs/graphql';

import AppointmentSortFields from './AppointmentSortFields';

@ArgsType()
export default class AppointmentArgs extends AbstractArgs {
  @Field({ nullable: true })
  status?: string; // multiple query

  @Field(() => ScheduledNotaryType, { nullable: true })
  type?: ScheduledNotaryType;

  @Field({ nullable: true })
  duration?: number;

  @Field({ nullable: true })
  notary?: string;

  @Field({ nullable: true })
  transaction?: string;

  @Field({ nullable: true })
  order?: AppointmentSortFields;

  @Field({ nullable: true })
  priorityId?: string;

  @Field({ nullable: true })
  state?: string;

  @Field({ nullable: true })
  clientInPersonFee?: number;

  @Field({ nullable: true })
  clientRONFee?: number;

  @Field({ nullable: true })
  notaryGetInPerson?: number;

  @Field({ nullable: true })
  notaryGetRON?: number;

  @Field({ nullable: true })
  fromDate?: Date;

  @Field({ nullable: true })
  toDate?: Date;

  @Field(() => [String], { nullable: true })
  locationIds?: string[];

  @Field({ nullable: true })
  onlyMine?: boolean;

  @Field({ nullable: true })
  documentStatus?: string; // multiple query

  @Field({ nullable: true })
  assignmentStatus?: string; // multiple query

  @Field({ nullable: true })
  autoGenShippingLabel?: boolean;

  @Field({ nullable: true })
  withDistance?: boolean;
}
