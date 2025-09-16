import AppointmentEntity from '@modules/appointment/appointment.entity';
import CompanyEntity from '@modules/company/company.entity';
import MessageEntity from '@modules/message/message.entity';
import ReturnedDocumentFeedbackEntity from '@modules/returnedDocumentFeedback/returnedDocumentFeedback.entity';
import { Field, ObjectType } from '@nestjs/graphql';
import GraphQLJSON from 'graphql-type-json';
import { Column, Entity, ManyToMany, ManyToOne, OneToMany, OneToOne } from 'typeorm';

import { AbstractEntity } from '../../common/abstract.entity';
import DocumentEntity from '../document/document.entity';
import { UserEntity } from '../user/user.entity';

@Entity({ name: 'files' })
@ObjectType('File')
export default class FileEntity extends AbstractEntity {
  @Column()
  @Field({ nullable: true })
  name: string;

  @Column()
  @Field({ nullable: true })
  type: string;

  @Column({ nullable: true })
  @Field({ nullable: true })
  extension?: string;

  @Column()
  @Field({ nullable: true })
  path: string;

  @Column()
  @Field({ nullable: true })
  pipeFrom: string;

  @Column({ nullable: true })
  @Field({ nullable: true })
  thumbnailPipeFrom: string;

  @Column({ name: 'document_id', nullable: true })
  @ManyToOne(() => DocumentEntity, (doc) => doc.files)
  document?: string;

  @Column({ name: 'user_id', nullable: true })
  @ManyToOne(() => UserEntity, (user) => user.files)
  user?: string;

  @ManyToMany(() => AppointmentEntity, (app) => app.files)
  appointments: AppointmentEntity[];

  @ManyToMany(() => MessageEntity, (message) => message.files)
  messages: MessageEntity[];

  @Column({ type: 'jsonb', nullable: true })
  @Field(() => GraphQLJSON, { nullable: true })
  details: any;

  @Column({ nullable: true })
  @Field({ nullable: true })
  size: number;

  @OneToMany(() => CompanyEntity, (company) => company.avatar)
  companies: CompanyEntity[];

  @Column({ name: 'returned_document_feedback_id', nullable: true })
  @ManyToOne(() => ReturnedDocumentFeedbackEntity, (doc) => doc.files)
  returnedDocumentFeedback?: string;

  @OneToOne(() => UserEntity, (user) => user.avatar, { nullable: true })
  avatarUser?: UserEntity;

  @Column({ nullable: true })
  @Field({ nullable: true })
  order?: number;

  static relations?: string[];
}
