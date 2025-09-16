import { AbstractEntity } from '@common/abstract.entity';
import CompanyEntity from '@modules/company/company.entity';
import PriceSettingEntity from '@modules/priceSetting/priceSetting.entity';
import TransactionTypeEntity from '@modules/transactionType/transactionType.entity';
import { UserEntity } from '@modules/user/user.entity';
import { Field, ObjectType } from '@nestjs/graphql';
import { Column, Entity, ManyToMany, OneToMany } from 'typeorm';

@Entity({ name: 'service_types' })
@ObjectType('ServiceType')
export default class ServiceTypeEntity extends AbstractEntity {
  @Column({ nullable: false })
  @Field({ nullable: true })
  name: string;

  @Column({ nullable: true })
  @Field({ nullable: true })
  description: string;

  @OneToMany(() => TransactionTypeEntity, (transactionType) => transactionType.serviceType)
  transactionTypes: TransactionTypeEntity[];

  @ManyToMany(() => CompanyEntity, (company) => company.serviceTypes)
  companies: CompanyEntity[];

  @ManyToMany(() => UserEntity, (assigner) => assigner.notaryServiceTypes)
  assigners: UserEntity[];

  @OneToMany(() => PriceSettingEntity, (price) => price.serviceType)
  priceSettings: PriceSettingEntity[];
}
