import { AbstractEntity } from '@common/abstract.entity';
import { IAddress } from '@interfaces/IAddress';
import FileEntity from '@modules/file/file.entity';
import InvoiceEntity from '@modules/invoice/invoice.entity';
import LocationEntity from '@modules/location/location.entity';
import PriceSettingEntity from '@modules/priceSetting/priceSetting.entity';
import ServiceTypeEntity from '@modules/serviceType/serviceType.entity';
import TransactionTypeEntity from '@modules/transactionType/transactionType.entity';
import { UserEntity } from '@modules/user/user.entity';
import { Field, ObjectType } from '@nestjs/graphql';
import { GraphQLJSONObject } from 'graphql-type-json';
import { Column, Entity, JoinTable, ManyToMany, ManyToOne, OneToMany } from 'typeorm';

@Entity({ name: 'companies' })
@ObjectType('Company')
export default class CompanyEntity extends AbstractEntity {
  @Field()
  @Column()
  name: string;

  @Column({ type: 'jsonb', name: 'address', nullable: true })
  @Field(() => GraphQLJSONObject, { nullable: true })
  address: IAddress;

  @OneToMany(() => UserEntity, (user) => user.company)
  users: UserEntity[];

  @Column({ name: 'avatar_id', nullable: true })
  @ManyToOne(() => FileEntity, (file) => file.companies)
  avatar: unknown;

  @OneToMany(() => LocationEntity, (location) => location.company)
  locations: LocationEntity[];

  @ManyToMany(() => ServiceTypeEntity, (serviceType) => serviceType.companies)
  @JoinTable({ name: 'companies_service_types' })
  serviceTypes: ServiceTypeEntity[];

  @OneToMany(() => TransactionTypeEntity, (transactionType) => transactionType.company)
  transactionTypes: TransactionTypeEntity[];

  @OneToMany(() => PriceSettingEntity, (price) => price.company)
  priceSettings: PriceSettingEntity[];

  /* ============= Use in invoice ============== */
  @Field()
  total: number;

  @Field()
  paid: number;

  @Field()
  balance: number;

  @Field()
  appointmentCount: number;

  @OneToMany(() => InvoiceEntity, (invoice) => invoice.company)
  invoices: InvoiceEntity[];

  elsIndex: string;

  elsSuggestionField: string;

  elsExtraFields: { key: string; type: string }[];

  elsFullTextSearchField: string;

  static elsIndex = 'companies';

  static elsSuggestionField = 'name';

  static elsFullTextSearchField = 'name'; // also need mapping for this field

  static elsExtraFields = [
    {
      key: 'name',
      type: 'text',
    },
    {
      key: 'address',
      type: 'object',
    },
  ];
}
