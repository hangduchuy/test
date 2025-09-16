import AbstractInput from '@common/dto/AbstractInput';
import FileInput from '@modules/file/dto/FileInput';
import FileEntity from '@modules/file/file.entity';
import { Field, InputType } from '@nestjs/graphql';

@InputType('NotaryUploadDocumentInput')
export default class NotaryUploadDocumentInput extends AbstractInput {
  @Field(() => String, { nullable: true })
  details?: string;

  @Field({ nullable: true })
  user?: string;

  @Field(() => FileInput, { nullable: true })
  file?: FileEntity;

  @Field({ nullable: true })
  appointment?: string;

  parentDocument?: string;

  version?: number;
}
