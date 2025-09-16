import { Paginated } from '@common/utils';
import { ObjectType } from '@nestjs/graphql';

import AppointmentEntity from '../appointment.entity';

@ObjectType()
export class PaginateAppointment extends Paginated(AppointmentEntity) {}
