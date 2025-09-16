import { Field, InputType, OmitType, PartialType } from '@nestjs/graphql';

import { CreateAppointmentInput } from './create-appointment.input';

@InputType()
export class UpdateAppointmentInput extends PartialType(OmitType(CreateAppointmentInput, ['transactionId'])) {
  @Field()
  id: string;
}
