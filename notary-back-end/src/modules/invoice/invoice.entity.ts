import { AbstractEntity } from '@common/abstract.entity';
import { InvoiceType } from '@common/constants/invoice.constant';
import CompanyEntity from '@modules/company/company.entity';
import InvoiceDetailEntity from '@modules/invoiceDetail/invoiceDetail.entity';
import PaymentEntity from '@modules/payment/payment.entity';
import TransactionEntity from '@modules/transaction/transaction.entity';
import { UserEntity } from '@modules/user/user.entity';
import { Field, ObjectType, registerEnumType } from '@nestjs/graphql';
import { Column, Entity, ManyToOne, OneToMany } from 'typeorm';

registerEnumType(InvoiceType, { name: 'InvoiceType' });

@Entity({ name: 'invoices' })
@ObjectType('Invoice')
export default class InvoiceEntity extends AbstractEntity {
  @Field()
  @Column({ name: 'invoice_id' })
  invoiceId: string;

  @Field(() => InvoiceType)
  @Column({
    type: 'enum',
    enum: InvoiceType,
    enumName: 'invoice_type_enum',
  })
  type: InvoiceType;

  @Column({ name: 'company_id', nullable: true })
  @ManyToOne(() => CompanyEntity, (company) => company.invoices, { nullable: true })
  company: unknown;

  @Column({ name: 'notary_id', nullable: true })
  @ManyToOne(() => UserEntity, (notary) => notary.invoices, { nullable: true })
  notary: unknown;

  @Column({ name: 'transaction_id' })
  @ManyToOne(() => TransactionEntity, (transaction) => transaction.invoice, { nullable: false })
  transaction: string;

  @OneToMany(() => PaymentEntity, (payment) => payment.invoice)
  payments: PaymentEntity[];

  @OneToMany(() => InvoiceDetailEntity, (invoiceDetail) => invoiceDetail.invoice)
  invoiceDetails: InvoiceDetailEntity[];

  @Field()
  paid: number;

  @Field()
  total: number;

  @Field()
  balance: number;

  @Field()
  numAppointments: number;

  target: string;
}
