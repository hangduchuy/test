import { Field, ObjectType } from '@nestjs/graphql';
import { Column, Entity, ManyToOne } from 'typeorm';

import { AbstractEntity } from '../../common/abstract.entity';
import WorkdayEntity from '../workday/workday.entity';

@Entity({ name: 'worktimes' })
@ObjectType('Worktime')
export default class WorktimeEntity extends AbstractEntity {
  @Column()
  @Field(() => String, { nullable: true })
  from: string;

  @Column()
  @Field(() => String, { nullable: true })
  to: string;

  @ManyToOne(() => WorkdayEntity, (workday) => workday.worktimes)
  workday: string;
}
