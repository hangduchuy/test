import { AbstractEntity } from '@common/abstract.entity';
import { AppointmentDocumentStatus, AppointmentStatus, AutoAssignStatus } from '@common/constants/appointment.constant';
import { ScheduledNotaryType } from '@common/constants/transaction.constant';
import { IAddress } from '@interfaces/IAddress';
import { IShippingOptions } from '@interfaces/IAppointment';
import AssignmentEntity from '@modules/assignment/assignment.entity';
import ChatRoomEntity from '@modules/chatRoom/chatRoom.entity';
import FileEntity from '@modules/file/file.entity';
import InvoiceDetailEntity from '@modules/invoiceDetail/invoiceDetail.entity';
import PriceEntity from '@modules/price/price.entity';
import TransactionEntity from '@modules/transaction/transaction.entity';
import TransactionTypeEntity from '@modules/transactionType/transactionType.entity';
import { UserEntity } from '@modules/user/user.entity';
import { Field, GraphQLISODateTime, ObjectType, registerEnumType } from '@nestjs/graphql';
import { GraphQLJSONObject } from 'graphql-type-json';
import { Column, Entity, JoinColumn, JoinTable, ManyToMany, ManyToOne, OneToMany, OneToOne } from 'typeorm';

registerEnumType(ScheduledNotaryType, { name: 'ScheduledNotaryType' });
registerEnumType(AppointmentStatus, { name: 'AppointmentStatus' });
registerEnumType(AppointmentDocumentStatus, { name: 'AppointmentDocumentStatus' });
registerEnumType(AutoAssignStatus, { name: 'AutoAssignStatus' });

@Entity({ name: 'appointments' })
@ObjectType('Appointment')
export default class AppointmentEntity extends AbstractEntity {
  @Field(() => AppointmentStatus)
  @Column({
    type: 'enum',
    enum: AppointmentStatus,
    default: AppointmentStatus.OPEN,
    enumName: 'appointment_status_enum',
  })
  status: AppointmentStatus;

  @Column({
    type: 'enum',
    enum: ScheduledNotaryType,
    default: ScheduledNotaryType.IN_PERSON,
    enumName: 'appointment_type_enum',
  })
  @Field(() => ScheduledNotaryType)
  type: ScheduledNotaryType;

  @ManyToMany(() => UserEntity, (signatory) => signatory.assignedSignatoryAppointment)
  @JoinTable({ name: 'appointments_signatories' })
  signatories: UserEntity[];

  @Column({ name: 'signatory_transaction_type_id', nullable: true })
  @ManyToOne(() => TransactionTypeEntity, (type) => type.signatoryAppointment, { nullable: true })
  signatoryTransactionType: string;

  @Column({
    type: 'timestamp without time zone',
    name: 'date',
    nullable: true,
  })
  @Field(() => GraphQLISODateTime, { nullable: true })
  date: Date;

  @Column({
    type: 'jsonb',
    name: 'address',
    nullable: true,
  })
  @Field(() => GraphQLJSONObject, { nullable: true })
  address: IAddress;

  @Column({ default: 3600 }) // default 1h -> 3600s
  @Field()
  duration: number;

  @Column({ name: 'notary_id', nullable: true })
  @ManyToOne(() => UserEntity, (notary) => notary.appointments, { nullable: true })
  notary: string;

  @Column({ name: 'transaction_id', nullable: true })
  @ManyToOne(() => TransactionEntity, (transaction) => transaction.appointments)
  transaction: string;

  @OneToMany(() => AssignmentEntity, (assignment) => assignment.appointment)
  assignments: AssignmentEntity[];

  @OneToOne(() => PriceEntity)
  @JoinColumn()
  price: PriceEntity;

  @OneToMany(() => InvoiceDetailEntity, (invoiceDetail) => invoiceDetail.appointment)
  invoiceDetail: InvoiceDetailEntity;

  @Field({ nullable: true })
  distance: number;

  @Field(() => [FileEntity], { nullable: true })
  @ManyToMany(() => FileEntity, (file) => file.appointments)
  @JoinTable({ name: 'appointments_files' })
  files: FileEntity[];

  @Column({ name: 'description', nullable: false, default: '' })
  @Field({ nullable: true })
  description: string;

  @OneToOne(() => ChatRoomEntity, (chatRoom) => chatRoom.appointment, { nullable: true })
  @JoinColumn()
  chatRoom: unknown;

  @Column()
  chatRoomId: string;

  @Field(() => AppointmentDocumentStatus, { nullable: true })
  @Column({
    type: 'enum',
    enum: AppointmentDocumentStatus,
    enumName: 'appointment_document_status_enum',
    nullable: false,
    name: 'document_status',
    default: AppointmentDocumentStatus.NONE,
  })
  documentStatus: AppointmentDocumentStatus;

  @Column({ name: 'auto_generate_shipping_label', default: false, nullable: false })
  @Field()
  autoGenShippingLabel: boolean;

  @Column({
    type: 'jsonb',
    name: 'shipping_options',
    nullable: true,
  })
  @Field(() => GraphQLJSONObject, { nullable: true })
  shippingOptions?: IShippingOptions;

  @Field(() => AutoAssignStatus, { nullable: true })
  @Column({
    type: 'enum',
    enum: AutoAssignStatus,
    enumName: 'appointment_auto_assign_status_enum',
    nullable: false,
    name: 'auto_assign_status',
    default: AutoAssignStatus.NONE,
  })
  autoAssignStatus: AutoAssignStatus;
}
