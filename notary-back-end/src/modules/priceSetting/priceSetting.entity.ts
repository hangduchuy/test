import { AbstractEntity } from '@common/abstract.entity';
import CompanyEntity from '@modules/company/company.entity';
import ServiceTypeEntity from '@modules/serviceType/serviceType.entity';
import TransactionTypeEntity from '@modules/transactionType/transactionType.entity';
import { UserEntity } from '@modules/user/user.entity';
import { Field, ObjectType } from '@nestjs/graphql';
import { Column, Entity, ManyToOne } from 'typeorm';

@Entity({ name: 'price_settings' })
@ObjectType('PriceSetting')
export default class PriceSettingEntity extends AbstractEntity {
  @Column({ name: 'transaction_type_id', nullable: true })
  @ManyToOne(() => TransactionTypeEntity, (transactionType) => transactionType.priceSettings)
  transactionType: string;

  @Column({ name: 'service_type_id', nullable: true })
  @ManyToOne(() => ServiceTypeEntity, (serviceType) => serviceType.priceSettings)
  serviceType: string;

  @Column({ name: 'notary_id', nullable: true })
  @ManyToOne(() => UserEntity, (notary) => notary.priceSettings, { nullable: true })
  notary: string;

  @Column({ name: 'company_id', nullable: true })
  @ManyToOne(() => CompanyEntity, (company) => company.priceSettings, { nullable: true })
  company: unknown;

  @Column({ name: 'price_in_person', nullable: false })
  @Field({ nullable: true })
  priceInPerson: number;

  @Column({ name: 'price_ron', nullable: false })
  @Field({ nullable: true })
  priceRON: number;

  @Field({ nullable: true })
  clientInPersonFee: number;

  @Field({ nullable: true })
  clientRONFee: number;

  @Field({ nullable: true })
  notaryGetInPerson: number;

  @Field({ nullable: true })
  notaryGetRON: number;

  @Column({ name: 'notary_percentage', nullable: true })
  @Field({ nullable: true })
  notaryFeePercentage: number;
}
