import { DocumentFeedbackConstant } from '@common/constants';
import AbstractArgs from '@common/dto/AbstractArgs';
import { ArgsType, Field } from '@nestjs/graphql';

@ArgsType()
export default class ReturnedDocumentFeedbackArgs extends AbstractArgs {
  @Field({ nullable: true })
  user?: string;

  @Field({ nullable: true })
  notaryUploadDocument?: string;

  @Field({ nullable: true })
  status?: DocumentFeedbackConstant.Status;
}
