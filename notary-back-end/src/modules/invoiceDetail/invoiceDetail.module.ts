import AppointmentModule from '@modules/appointment/appointment.module';
import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import InvoiceDetailEntity from './invoiceDetail.entity';
import InvoiceDetailResolver from './invoiceDetail.resolver';
import InvoiceDetailService from './invoiceDetail.service';

@Module({
  imports: [TypeOrmModule.forFeature([InvoiceDetailEntity]), forwardRef(() => AppointmentModule)],
  exports: [InvoiceDetailService],
  providers: [InvoiceDetailService, InvoiceDetailResolver],
})
export default class InvoiceDetailModule {}
