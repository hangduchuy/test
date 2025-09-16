import { AbstractEntity } from '@common/abstract.entity';
import AppointmentEntity from '@modules/appointment/appointment.entity';
import { UserEntity } from '@modules/user/user.entity';
import { Field, ObjectType } from '@nestjs/graphql';
import { IsNumber, Max, Min } from 'class-validator';
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';

@Entity({ name: 'user_ratings' })
@ObjectType('UserRating')
export class UserRatingEntity extends AbstractEntity {
  @Column({ name: 'appointment_id' })
  @ManyToOne(() => AppointmentEntity)
  @JoinColumn()
  appointment: string;

  @Column({ name: 'rater_user_id' })
  @ManyToOne(() => UserEntity)
  @JoinColumn()
  raterUser: string;

  @Column({ name: 'rated_user_id' })
  @ManyToOne(() => UserEntity)
  @JoinColumn()
  ratedUser: string;

  @Field()
  @Column({ type: 'float4' })
  @IsNumber({ maxDecimalPlaces: 5 })
  @Min(0)
  @Max(5)
  rating: number;

  @Field({ nullable: true })
  @Column({ type: 'text', nullable: true, default: null })
  review?: string;
}
