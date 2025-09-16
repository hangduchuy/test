import { AbstractEntity } from '@common/abstract.entity';
import { PaymentMethod } from '@common/constants/payment.constants';
import InvoiceEntity from '@modules/invoice/invoice.entity';
import { Field, ObjectType, registerEnumType } from '@nestjs/graphql';
import { Column, Entity, ManyToOne } from 'typeorm';

registerEnumType(PaymentMethod, { name: 'PaymentMethod' });

@Entity({ name: 'payments' })
@ObjectType('Payment')
export default class PaymentEntity extends AbstractEntity {
  @Field(() => PaymentMethod)
  @Column({
    type: 'enum',
    enum: PaymentMethod,
    enumName: 'payment_method_enum',
  })
  method: PaymentMethod;

  @Field({ nullable: true })
  @Column({ nullable: true })
  reference: string;

  @Field()
  @Column({ nullable: false, type: 'float' })
  amount: number;

  @ManyToOne(() => InvoiceEntity, (invoice) => invoice.payments)
  @Column({ name: 'invoice_id' })
  invoice: string;
}
