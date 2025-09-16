import AbstractResolverFactory from '@common/abstract.resolver';
import AppointmentEntity from '@modules/appointment/appointment.entity';
import AppointmentService from '@modules/appointment/appointment.service';
import { Parent, ResolveField, Resolver } from '@nestjs/graphql';

import InvoiceDetailArgs from './dto/InvoiceDetailArgs';
import InvoiceDetailInput from './dto/InvoiceDetailInput';
import InvoiceDetailEntity from './invoiceDetail.entity';
import InvoiceDetailService from './invoiceDetail.service';

@Resolver(() => InvoiceDetailEntity)
export default class InvoiceDetailResolver extends AbstractResolverFactory(
  InvoiceDetailEntity,
  InvoiceDetailArgs,
  InvoiceDetailInput,
) {
  constructor(
    private readonly _invoiceDetailService: InvoiceDetailService,
    public readonly appointmentService: AppointmentService,
  ) {
    super(_invoiceDetailService);
  }

  @ResolveField(() => AppointmentEntity, { nullable: true })
  async appointment(@Parent() invoiceDetail: InvoiceDetailEntity) {
    const appointment = await this.appointmentService.findOne({
      id: invoiceDetail.appointment,
    });
    return appointment ? appointment : null;
  }
}
