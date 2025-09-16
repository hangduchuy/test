import { AbstractEntity } from '@common/abstract.entity';
import { ActivityLogEnum, LogLevelEnum, LogTypeEnum } from '@common/constants/logger.constant';
import TransactionEntity from '@modules/transaction/transaction.entity';
import { UserEntity } from '@modules/user/user.entity';
import { Field, ObjectType, registerEnumType } from '@nestjs/graphql';
import { GraphQLJSONObject } from 'graphql-type-json';
import { Column, Entity, ManyToOne } from 'typeorm';

registerEnumType(LogLevelEnum, { name: 'LogLevelEnum' });
registerEnumType(LogTypeEnum, { name: 'LogTypeEnum' });
registerEnumType(ActivityLogEnum, { name: 'ActivityLogEnum' });
@Entity({ name: 'logger' })
@ObjectType('Logger')
export default class LoggerEntity extends AbstractEntity {
  @Column({
    type: 'enum',
    enum: LogLevelEnum,
    default: LogLevelEnum.INFO,
    enumName: 'log_level_enum',
  })
  @Field(() => LogLevelEnum, { nullable: true })
  level: LogLevelEnum;

  @Column({
    type: 'enum',
    enum: LogTypeEnum,
    default: LogTypeEnum.GENERAL,
    enumName: 'log_type_enum',
  })
  @Field(() => LogTypeEnum, { nullable: true })
  type: LogTypeEnum;

  @Column({
    type: 'enum',
    enum: ActivityLogEnum,
    enumName: 'activity_log_enum',
  })
  @Field(() => ActivityLogEnum, { nullable: true })
  activityType: ActivityLogEnum;

  @Column({ type: 'jsonb', nullable: true })
  @Field(() => GraphQLJSONObject)
  details: any;

  @Column({ name: 'transaction_id', nullable: true })
  @ManyToOne(() => TransactionEntity, (transaction) => transaction.logs)
  transaction: unknown;

  @Column({ name: 'user_id' })
  @ManyToOne(() => UserEntity, (user) => user.logs)
  user: unknown;
}
