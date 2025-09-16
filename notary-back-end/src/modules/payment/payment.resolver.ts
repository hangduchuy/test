import AbstractResolverFactory from '@common/abstract.resolver';
import { COMPANY_DEFAULT_ID } from '@common/constants/company.constants';
import { InvoiceType } from '@common/constants/invoice.constant';
import { summaryPriceBaseSQL } from '@common/constants/payment.constants';
import { RoleType, StatusType } from '@common/constants/user.constant';
import { generateSQL } from '@common/utils/string.utils';
import { ISummaryPriceQuerySQL } from '@interfaces/IPayment';
import CompanyService from '@modules/company/company.service';
import InvoiceEntity from '@modules/invoice/invoice.entity';
import InvoiceService from '@modules/invoice/invoice.service';
import InvoiceDetailService from '@modules/invoiceDetail/invoiceDetail.service';
import TransactionEntity from '@modules/transaction/transaction.entity';
import TransactionService from '@modules/transaction/transaction.service';
import { UserService } from '@modules/user/user.service';
import { Parent, Query, ResolveField, Resolver } from '@nestjs/graphql';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';

import PaymentArgs from './dto/PaymentArgs';
import PaymentInput from './dto/PaymentInput';
import SummaryPrice from './dto/SummaryPrice';
import PaymentEntity from './payment.entity';
import PaymentService from './payment.service';

@Resolver(() => PaymentEntity)
export default class PaymentResolver extends AbstractResolverFactory(PaymentEntity, PaymentArgs, PaymentInput) {
  constructor(
    private readonly _paymentService: PaymentService,
    @InjectRepository(PaymentEntity)
    private readonly _paymentRepository: Repository<PaymentEntity>,
    private readonly _transactionService: TransactionService,
    private readonly _invoiceService: InvoiceService,
    private readonly _invoiceDetailService: InvoiceDetailService,
    private readonly _userService: UserService,
    public readonly companyService: CompanyService,
  ) {
    super(_paymentService);
  }

  @ResolveField(() => TransactionEntity, { nullable: true })
  async transaction(@Parent() payment: PaymentEntity) {
    return this._paymentService.getTransactionPayment(payment);
  }

  @ResolveField(() => InvoiceEntity, { nullable: true })
  async invoice(@Parent() payment: PaymentEntity) {
    return this._invoiceService.findById(payment.invoice);
  }

  @Query(() => SummaryPrice, { name: 'getSummaryPrice' })
  async getSumPrice(): Promise<SummaryPrice> {
    const summaryPrice = new SummaryPrice(0, 0, 0, 0);
    // client price
    // get companies
    const companies = await this.companyService.find({
      id: Not(COMPANY_DEFAULT_ID),
    });
    // query client fee
    if (companies.length > 0) {
      const clientQueryData: ISummaryPriceQuerySQL = {
        invoiceType: InvoiceType.CLIENT,
        targetIds: `"invoice"."company_id" IN (${companies.map((company) => `'${company.id}'`).join(', ')}) AND`,
      };
      const [clientSummaryPrice] = await this._paymentRepository.query(
        generateSQL(summaryPriceBaseSQL, clientQueryData),
      );
      summaryPrice.setTotalClientFee(parseInt(clientSummaryPrice.sum || '0', 10));
      summaryPrice.setTotalClientPaid(parseInt(clientSummaryPrice.paid || '0', 10));
    }
    // notary price
    // get notaries
    const notaries = await this._userService.find({
      role: RoleType.NOTARY,
      status: StatusType.ACTIVE,
    });
    // query notary get
    if (notaries.length > 0) {
      const notaryQueryData: ISummaryPriceQuerySQL = {
        invoiceType: InvoiceType.NOTARY,
        targetIds: `"invoice"."notary_id" IN (${notaries.map((notary) => `'${notary.id}'`).join(', ')}) AND`,
      };
      const [notarySummaryPrice] = await this._paymentRepository.query(
        generateSQL(summaryPriceBaseSQL, notaryQueryData),
      );
      summaryPrice.setTotalNotaryGet(parseInt(notarySummaryPrice.sum || '0', 10));
      summaryPrice.setTotalNotaryPaid(parseInt(notarySummaryPrice.paid || '0', 10));
    }
    return summaryPrice;
  }
}
