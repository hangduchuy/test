import { AbstractEntity } from '@common/abstract.entity';
import { AssignmentStatus } from '@common/constants/assignment.constant';
import AppointmentEntity from '@modules/appointment/appointment.entity';
import NegotiationEntity from '@modules/negotiation/negotiation.entity';
import PriceEntity from '@modules/price/price.entity';
import { UserEntity } from '@modules/user/user.entity';
import { Field, ObjectType, registerEnumType } from '@nestjs/graphql';
import { Column, Entity, JoinColumn, ManyToOne, OneToMany, OneToOne } from 'typeorm';

registerEnumType(AssignmentStatus, { name: 'AssignmentStatus' });

@Entity({ name: 'appointment_assignments' })
@ObjectType('Assignment')
export default class AssignmentEntity extends AbstractEntity {
  @Field(() => AssignmentStatus)
  @Column({
    type: 'enum',
    enum: AssignmentStatus,
    default: AssignmentStatus.PENDING,
    enumName: 'assignment_status_enum',
  })
  status: AssignmentStatus;

  @Column({ name: 'notary_id' })
  @ManyToOne(() => UserEntity, (user) => user.assignments)
  notary: string;

  @Column({ name: 'appointment_id' })
  @ManyToOne(() => AppointmentEntity, (appointment) => appointment.assignments)
  appointment: string;

  @OneToOne(() => PriceEntity)
  @JoinColumn()
  price: PriceEntity;

  @OneToMany(() => NegotiationEntity, (negotiation) => negotiation.assignment)
  negotiations: string[];
}
