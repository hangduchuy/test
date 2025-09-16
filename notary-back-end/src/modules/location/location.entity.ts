import { AbstractEntity } from '@common/abstract.entity';
import { IAddress } from '@interfaces/IAddress';
import { IFedExShippingAccount } from '@interfaces/IFedEx';
import CompanyEntity from '@modules/company/company.entity';
import { ElasticSearchEntityFields } from '@modules/elasticsearch/utils';
import TransactionEntity from '@modules/transaction/transaction.entity';
import { UserEntity } from '@modules/user/user.entity';
import UsersLocationsEntity from '@modules/usersLocations/usersLocations.entity';
import { Field, ObjectType } from '@nestjs/graphql';
import { GraphQLJSONObject } from 'graphql-type-json';
import { Column, Entity, ManyToOne, OneToMany } from 'typeorm';

@Entity({ name: 'locations' })
@ObjectType('Location')
export default class LocationEntity extends AbstractEntity implements ElasticSearchEntityFields {
  @Column({ type: 'jsonb', name: 'address', nullable: true })
  @Field(() => GraphQLJSONObject, { nullable: true })
  address?: IAddress;

  @Column({ nullable: true })
  @Field({ nullable: true })
  name?: string;

  @Column({ nullable: true })
  @Field({ nullable: true })
  number?: string;

  /* =================== location ============= */
  @OneToMany(() => UsersLocationsEntity, (usersLocations) => usersLocations.location)
  locationToUsers: UsersLocationsEntity[];

  @Column({ name: 'company_id', nullable: false })
  @ManyToOne(() => CompanyEntity, (company) => company.locations, { nullable: false })
  company: unknown;

  @OneToMany(() => TransactionEntity, (transaction) => transaction.location)
  transactions: TransactionEntity[];

  @OneToMany(() => UserEntity, (user) => user.mainLocation)
  mainUsers: UserEntity[];

  @Column({
    type: 'jsonb',
    name: 'return_shipping_account',
    nullable: true,
  })
  @Field(() => GraphQLJSONObject, { nullable: true })
  returnShippingAccount: IFedExShippingAccount;

  elsIndex: string;

  elsSuggestionField: string;

  elsExtraFields: { key: string; type: string }[];

  elsFullTextSearchField: string;

  static elsIndex = 'locations';

  static elsSuggestionField = 'name';

  static elsFullTextSearchField = 'name'; // also need mapping for this field

  static elsExtraFields = [
    {
      key: 'name',
      type: 'text',
    },
    {
      key: 'company',
      type: 'keyword',
    },
    {
      key: 'address',
      type: 'object',
    },
  ];
}
