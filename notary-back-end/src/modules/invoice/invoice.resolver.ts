import AbstractResolverFactory from '@common/abstract.resolver';
import AppointmentEntity from '@modules/appointment/appointment.entity';
import AppointmentService from '@modules/appointment/appointment.service';
import AppointmentDto from '@modules/appointment/dto/AppointmentDto';
import CompanyEntity from '@modules/company/company.entity';
import CompanyService from '@modules/company/company.service';
import InvoiceDetailDto from '@modules/invoiceDetail/dto/InvoiceDetailDto';
import InvoiceDetailEntity from '@modules/invoiceDetail/invoiceDetail.entity';
import InvoiceDetailService from '@modules/invoiceDetail/invoiceDetail.service';
import PaymentDto from '@modules/payment/dto/PaymentDto';
import PaymentEntity from '@modules/payment/payment.entity';
import PaymentService from '@modules/payment/payment.service';
import TransactionEntity from '@modules/transaction/transaction.entity';
import TransactionService from '@modules/transaction/transaction.service';
import { UserEntity } from '@modules/user/user.entity';
import { UserService } from '@modules/user/user.service';
import { Mutation, Parent, ResolveField, Resolver } from '@nestjs/graphql';
import { In } from 'typeorm';

import InvoiceArgs from './dto/InvoiceArgs';
import InvoiceInput from './dto/InvoiceInput';
import InvoiceEntity from './invoice.entity';
import InvoiceService from './invoice.service';

@Resolver(() => InvoiceEntity)
export default class InvoiceResolver extends AbstractResolverFactory(InvoiceEntity, InvoiceArgs, InvoiceInput) {
  constructor(
    private readonly _invoiceService: InvoiceService,
    private readonly _paymentService: PaymentService,
    private readonly _appointmentService: AppointmentService,
    private readonly _transactionService: TransactionService,
    private readonly _invoiceDetailService: InvoiceDetailService,
    public readonly companyService: CompanyService,
    public readonly userService: UserService,
  ) {
    super(_invoiceService);
  }

  @ResolveField(() => [PaymentEntity])
  async payments(@Parent() invoice: InvoiceEntity): Promise<PaymentDto[]> {
    const payments = await this._paymentService.find({ invoice: invoice.id });
    return payments;
  }

  @ResolveField(() => [AppointmentEntity])
  async appointments(@Parent() invoice: InvoiceEntity): Promise<AppointmentDto[]> {
    const invoiceDetails = await this._invoiceDetailService.find({
      invoice: invoice.id,
    });
    return this._appointmentService.find({
      id: In(invoiceDetails.map((invoiceDetail) => invoiceDetail.appointment)),
    });
  }

  @ResolveField(() => [InvoiceDetailEntity])
  async invoiceDetails(@Parent() invoice: InvoiceEntity): Promise<InvoiceDetailDto[]> {
    return this._invoiceDetailService.find({
      invoice: invoice.id,
    });
  }

  @ResolveField(() => TransactionEntity)
  async transaction(@Parent() invoice: InvoiceEntity) {
    return this._transactionService.findById(invoice.transaction);
  }

  @ResolveField(() => CompanyEntity)
  async company(@Parent() invoice: InvoiceEntity) {
    return this.companyService.findById(invoice.company as string);
  }

  @ResolveField(() => UserEntity)
  async notary(@Parent() invoice: InvoiceEntity) {
    return this.userService.findById(invoice.notary as string);
  }

  @Mutation(() => String)
  autoGenInvoice(): string {
    // await this._invoiceService.autoInvoice();
    return 'SUCCESS';
  }
}
