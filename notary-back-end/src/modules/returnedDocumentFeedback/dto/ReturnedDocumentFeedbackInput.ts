import { DocumentFeedbackConstant } from '@common/constants';
import AbstractInput from '@common/dto/AbstractInput';
import { Field, InputType } from '@nestjs/graphql';

@InputType()
export default class ReturnedDocumentFeedbackInput extends AbstractInput {
  @Field(() => String, { nullable: true })
  user?: string;

  @Field(() => String, { nullable: true })
  notaryUploadDocument?: string;

  @Field(() => String, { nullable: true })
  content?: string;

  @Field(() => DocumentFeedbackConstant.Status)
  status: DocumentFeedbackConstant.Status;
}
