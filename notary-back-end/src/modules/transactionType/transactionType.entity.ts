import { AbstractEntity } from '@common/abstract.entity';
import { ITransactionTypeConfigs } from '@interfaces/ITransactionType';
import AppointmentEntity from '@modules/appointment/appointment.entity';
import CompanyEntity from '@modules/company/company.entity';
import PriceSettingEntity from '@modules/priceSetting/priceSetting.entity';
import ServiceTypeEntity from '@modules/serviceType/serviceType.entity';
import TransactionEntity from '@modules/transaction/transaction.entity';
import { Field, ObjectType } from '@nestjs/graphql';
import { GraphQLJSONObject } from 'graphql-type-json';
import { Column, Entity, ManyToOne, OneToMany } from 'typeorm';

@Entity({ name: 'transaction_types' })
@ObjectType('TransactionType')
export default class TransactionTypeEntity extends AbstractEntity {
  @Column({ nullable: false })
  @Field({ nullable: true })
  name: string;

  @Column({ nullable: true })
  @Field({ nullable: true })
  description: string;

  @Column({ name: 'service_type_id', nullable: false })
  @ManyToOne(() => ServiceTypeEntity, (serviceType) => serviceType.transactionTypes)
  serviceType: string;

  @OneToMany(() => TransactionEntity, (transaction) => transaction.transactionType)
  transactions: TransactionEntity[];

  @OneToMany(() => AppointmentEntity, (transaction) => transaction.signatoryTransactionType)
  signatoryAppointment: TransactionEntity[];

  @OneToMany(() => PriceSettingEntity, (price) => price.transactionType)
  priceSettings: PriceSettingEntity[];

  @Column({ name: 'company_id', nullable: true })
  @ManyToOne(() => CompanyEntity, (company) => company.transactionTypes, { nullable: true })
  company: string;

  @Column({
    type: 'jsonb',
    name: 'configs',
    nullable: true,
  })
  @Field(() => GraphQLJSONObject, { nullable: true })
  configs: ITransactionTypeConfigs;
}
