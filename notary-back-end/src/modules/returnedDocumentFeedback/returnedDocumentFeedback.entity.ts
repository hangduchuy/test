import { AbstractEntity } from '@common/abstract.entity';
import { DocumentFeedbackConstant } from '@common/constants';
import FileEntity from '@modules/file/file.entity';
import NotaryUploadDocumentEntity from '@modules/notaryUploadDocument/notaryUploadDocument.entity';
import { UserEntity } from '@modules/user/user.entity';
import { Field, ObjectType, registerEnumType } from '@nestjs/graphql';
import { Column, Entity, ManyToOne, OneToMany } from 'typeorm';

registerEnumType(DocumentFeedbackConstant.Status, { name: 'DocumentFeedbackStatus' });

@Entity('returned_document_feedbacks')
@ObjectType('ReturnedDocumentFeedback')
export default class ReturnedDocumentFeedbackEntity extends AbstractEntity {
  @Column({ name: 'user_id' })
  @ManyToOne(() => UserEntity)
  user: string;

  @Column({ name: 'notary_upload_document_id' })
  @ManyToOne(() => NotaryUploadDocumentEntity)
  notaryUploadDocument: string;

  @Column({
    type: 'enum',
    enum: DocumentFeedbackConstant.Status,
    enumName: 'returned_document_feedback_status_enum',
  })
  @Field(() => DocumentFeedbackConstant.Status)
  status: DocumentFeedbackConstant.Status;

  @Column({
    type: 'text',
    nullable: true,
  })
  @Field(() => String, { nullable: true })
  content: string;

  @OneToMany(() => FileEntity, (file) => file.returnedDocumentFeedback)
  @Field(() => [FileEntity], { nullable: true })
  files: FileEntity[];
}
