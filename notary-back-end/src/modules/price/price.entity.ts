import { AbstractEntity } from '@common/abstract.entity';
import TransactionEntity from '@modules/transaction/transaction.entity';
import { Field, ObjectType } from '@nestjs/graphql';
import { Column, Entity, OneToOne } from 'typeorm';

@ObjectType('Price')
@Entity('prices')
export default class PriceEntity extends AbstractEntity {
  @Field({ nullable: true })
  @Column({
    default: 0,
    nullable: true,
  })
  notaryInPersonOffer?: number;

  @Field({ nullable: true })
  @Column({
    default: 0,
    nullable: true,
  })
  notaryRONOffer?: number;

  @Field({ nullable: true })
  @Column({
    default: 0,
    nullable: true,
  })
  systemInPersonFee?: number;

  @Field({ nullable: true })
  @Column({
    default: 0,
    nullable: true,
  })
  systemRONFee?: number;

  @Field({ nullable: true })
  @Column({
    default: 0,
    nullable: true,
  })
  notaryFeePercentage?: number;

  @OneToOne(() => TransactionEntity, (transaction) => transaction.price)
  transaction: TransactionEntity;
}
