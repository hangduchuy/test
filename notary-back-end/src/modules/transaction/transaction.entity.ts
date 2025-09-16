import { AbstractEntity } from '@common/abstract.entity';
import { TransactionStatusEnum } from '@common/constants/transaction.constant';
import { IAddress } from '@interfaces/IAddress';
import { IFedExShippingAccount } from '@interfaces/IFedEx';
import AppointmentEntity from '@modules/appointment/appointment.entity';
import DocumentEntity from '@modules/document/document.entity';
import { ElasticSearchEntityFields } from '@modules/elasticsearch/utils';
import InvoiceEntity from '@modules/invoice/invoice.entity';
import LocationEntity from '@modules/location/location.entity';
import LoggerEntity from '@modules/logger/logger.entity';
import PriceEntity from '@modules/price/price.entity';
import TransactionTypeEntity from '@modules/transactionType/transactionType.entity';
import { UserEntity } from '@modules/user/user.entity';
import { Field, ObjectType, registerEnumType } from '@nestjs/graphql';
import { GraphQLJSONObject } from 'graphql-type-json';
import { Column, Entity, JoinColumn, JoinTable, ManyToMany, ManyToOne, OneToMany, OneToOne } from 'typeorm';

registerEnumType(TransactionStatusEnum, { name: 'TransactionStatusEnum' });

@Entity({ name: 'transactions' })
@ObjectType('Transaction')
export default class TransactionEntity extends AbstractEntity implements ElasticSearchEntityFields {
  @Column()
  @Field(() => String)
  reference: string;

  @Column()
  @Field(() => String)
  description: string;

  @Column({
    type: 'enum',
    enum: TransactionStatusEnum,
    default: TransactionStatusEnum.ACTIVE,
    enumName: 'trans_status_enum',
  })
  @Field(() => TransactionStatusEnum)
  status: TransactionStatusEnum;

  @ManyToMany(() => UserEntity, (assigner) => assigner.assignedTransactions)
  @JoinTable({ name: 'transactions_assigners' })
  assigners: UserEntity[];

  @Column({ name: 'created_by_id' })
  @ManyToOne(() => UserEntity, (user) => user.createdTransactions, { nullable: true })
  createdBy: unknown;

  @Column({ default: false })
  @Field(() => Boolean, { nullable: true })
  isPaid: boolean;

  @OneToMany(() => AppointmentEntity, (appointment) => appointment.transaction)
  appointments: AppointmentEntity[];

  @Column({ name: 'transaction_type_id', nullable: true })
  @ManyToOne(() => TransactionTypeEntity, (type) => type.transactions, { nullable: true })
  transactionType: string;

  notaryOffer: number;

  @OneToMany(() => InvoiceEntity, (invoice) => invoice.transaction)
  invoice: InvoiceEntity;

  @OneToMany(() => DocumentEntity, (document) => document.transaction)
  documents: DocumentEntity[];

  @Column({ name: 'location_id', nullable: true })
  @ManyToOne(() => LocationEntity, (location) => location.transactions, { nullable: true })
  location: unknown;

  @OneToMany(() => LoggerEntity, (log) => log.transaction)
  logs: LoggerEntity[];

  @Column({ name: 'required_scan_doc', default: false, nullable: false })
  @Field()
  requiredScanDoc: boolean;

  @Column({
    type: 'jsonb',
    name: 'return_shipping_address',
    nullable: true,
  })
  @Field(() => GraphQLJSONObject, { nullable: true })
  returnShippingAddress: IAddress;

  @Column({ name: 'return_shipping_number', nullable: true })
  @Field({ nullable: true })
  returnShippingNumber: string;

  @Column({
    type: 'jsonb',
    name: 'return_shipping_account',
    nullable: true,
  })
  @Field(() => GraphQLJSONObject, { nullable: true })
  returnShippingAccount: IFedExShippingAccount;

  @OneToOne(() => PriceEntity, (price) => price.transaction)
  @JoinColumn()
  price: PriceEntity;

  @ManyToMany(() => UserEntity, { nullable: true })
  @JoinTable({ name: 'transactions_signatories' })
  signatories?: UserEntity[];

  // Elasticsearch config
  elsIndex: string;

  elsSuggestionField: string;

  elsExtraFields: { key: string; type: string }[];

  elsFullTextSearchField: string;

  static elsIndex = 'transactions';

  static elsSuggestionField = 'reference';

  elsExtraSuggestionFields = [
    {
      field: 'description',
    },
  ];

  static elsFullTextSearchField = 'reference'; // also need mapping for this field

  elsExtraFullTextSearchFields = [
    {
      field: 'description',
    },
  ]; // also need mapping for these fields

  static elsExtraFields = [
    {
      key: 'reference',
      type: 'text',
    },
    {
      key: 'description',
      type: 'text',
    },
  ];
}
