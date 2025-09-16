import TransactionEntity from '@modules/transaction/transaction.entity';
import { Field, ObjectType, registerEnumType } from '@nestjs/graphql';
import GraphQLJSON from 'graphql-type-json';
import { Column, Entity, ManyToOne, OneToMany } from 'typeorm';

import { AbstractEntity } from '../../common/abstract.entity';
import { DocumentConstant } from '../../common/constants';
import FileEntity from '../file/file.entity';
import { UserEntity } from '../user/user.entity';

registerEnumType(DocumentConstant.Type, { name: 'DocumentType' });
registerEnumType(DocumentConstant.SubType, { name: 'DocumentSubType' });
registerEnumType(DocumentConstant.Status, { name: 'DocumentStatus' });

@Entity({ name: 'documents' })
@ObjectType('Document')
export default class DocumentEntity extends AbstractEntity {
  @Column({ type: 'enum', enum: DocumentConstant.Type })
  @Field(() => DocumentConstant.Type, { nullable: true })
  type: DocumentConstant.Type;

  @Column({
    type: 'enum',
    enum: DocumentConstant.SubType,
    enumName: 'document_sub_type_enum',
    name: 'sub_type',
    nullable: false,
    default: DocumentConstant.SubType.COMMON,
  })
  @Field(() => DocumentConstant.SubType, { nullable: true })
  subType: DocumentConstant.SubType;

  @Column({
    type: 'enum',
    enum: DocumentConstant.Status,
    enumName: 'document_status_enum',
    default: DocumentConstant.Status.UNVERIFIED,
  })
  @Field(() => DocumentConstant.Status, { nullable: true })
  status: DocumentConstant.Status;

  @OneToMany(() => FileEntity, (file) => file.document)
  @Field(() => [FileEntity], { nullable: true })
  files: FileEntity[];

  @Column({ type: 'jsonb', nullable: true })
  @Field(() => GraphQLJSON, { nullable: true })
  details: any;

  @ManyToOne(() => UserEntity)
  user: string;

  @Column({ name: 'transaction_id', nullable: true })
  @ManyToOne(() => TransactionEntity, (transaction) => transaction.documents)
  transaction: string;
}
