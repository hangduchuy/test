import { AbstractEntity } from '@common/abstract.entity';
import { NegotiationStatus } from '@common/constants/negotiation.constant';
import AssignmentEntity from '@modules/assignment/assignment.entity';
import { UserEntity } from '@modules/user/user.entity';
import { Field, ObjectType, registerEnumType } from '@nestjs/graphql';
import { Column, Entity, ManyToOne } from 'typeorm';

registerEnumType(NegotiationStatus, {
  name: 'NegotiationStatus',
});

@ObjectType('Negotiation')
@Entity('negotiation')
export default class NegotiationEntity extends AbstractEntity {
  @Column({ name: 'user_id' })
  @ManyToOne(() => UserEntity)
  user: string;

  @Field(() => NegotiationStatus, { nullable: true })
  @Column({
    type: 'enum',
    enum: NegotiationStatus,
    nullable: false,
    default: NegotiationStatus.PENDING,
  })
  status: NegotiationStatus;

  @Column({ name: 'assignment_id' })
  @ManyToOne(() => AssignmentEntity, (assignment) => assignment.negotiations)
  assignment: string;

  @Field({ nullable: true })
  @Column({ nullable: true })
  desiredPrice?: number;

  @Field({ nullable: true })
  @Column('text', { nullable: true })
  message?: string;
}
