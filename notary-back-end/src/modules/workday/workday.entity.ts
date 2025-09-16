import { Field, ObjectType, registerEnumType } from '@nestjs/graphql';
import { Column, Entity, ManyToOne, OneToMany } from 'typeorm';

import { AbstractEntity } from '../../common/abstract.entity';
import { WorkdayConstant } from '../../common/constants';
import { UserEntity } from '../user/user.entity';
import WorktimeEntity from '../worktime/worktime.entity';

registerEnumType(WorkdayConstant.DATENAME, { name: 'DateName' });

@Entity({ name: 'workdays' })
@ObjectType('Workday')
export default class WorkdayEntity extends AbstractEntity {
  @Column({ type: 'enum', enum: WorkdayConstant.DATENAME })
  @Field(() => WorkdayConstant.DATENAME, { nullable: true })
  day: WorkdayConstant.DATENAME;

  @Column({ default: false })
  @Field(() => Boolean, { nullable: true })
  availability: boolean;

  @OneToMany(() => WorktimeEntity, (worktime) => worktime.workday)
  @Field(() => [WorktimeEntity], { nullable: true })
  worktimes: WorktimeEntity[];

  @ManyToOne(() => UserEntity, (user) => user.availability)
  user: string;
}
