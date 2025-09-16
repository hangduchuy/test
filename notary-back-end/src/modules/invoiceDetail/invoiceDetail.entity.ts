import { AbstractEntity } from '@common/abstract.entity';
import AppointmentEntity from '@modules/appointment/appointment.entity';
import InvoiceEntity from '@modules/invoice/invoice.entity';
import { Field, ObjectType } from '@nestjs/graphql';
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';

@Entity({ name: 'invoice_details' })
@ObjectType('InvoiceDetail')
export default class InvoiceDetailEntity extends AbstractEntity {
  @Column({ name: 'invoice_id' })
  @ManyToOne(() => InvoiceEntity, (invoice) => invoice.invoiceDetails)
  invoice: string;

  @Column({ name: 'appointment_id' })
  @ManyToOne(() => AppointmentEntity, (appointment) => appointment.invoiceDetail)
  @JoinColumn()
  appointment: string;

  @Column()
  @Field()
  fee: number;
}
