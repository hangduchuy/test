import AppointmentEntity from '@modules/appointment/appointment.entity';
import ReturnedDocumentFeedbackEntity from '@modules/returnedDocumentFeedback/returnedDocumentFeedback.entity';
import { Field, ObjectType } from '@nestjs/graphql';
import GraphQLJSON from 'graphql-type-json';
import { Column, Entity, JoinColumn, ManyToOne, OneToMany, OneToOne } from 'typeorm';

import { AbstractEntity } from '../../common/abstract.entity';
import FileEntity from '../file/file.entity';
import { UserEntity } from '../user/user.entity';

@Entity({ name: 'notary_upload_documents' })
@ObjectType('NotaryUploadDocument')
export default class NotaryUploadDocumentEntity extends AbstractEntity {
  @OneToOne(() => FileEntity, { cascade: ['soft-remove'] })
  @JoinColumn()
  @Field(() => FileEntity, { nullable: true })
  file: FileEntity;

  @Column({ type: 'jsonb', nullable: true })
  @Field(() => GraphQLJSON, { nullable: true })
  details: unknown;

  @Column({ name: 'user_id' })
  @ManyToOne(() => UserEntity)
  user: string;

  @Column({ name: 'appointment_id' })
  @ManyToOne(() => AppointmentEntity)
  appointment: string;

  @Column({ name: 'parent_document_id', nullable: true })
  @ManyToOne(() => NotaryUploadDocumentEntity)
  parentDocument: string;

  @OneToMany(() => ReturnedDocumentFeedbackEntity, (feedback) => feedback.notaryUploadDocument)
  feedbacks: ReturnedDocumentFeedbackEntity[];

  @Column({ type: 'smallint', nullable: true })
  version: number;
}
