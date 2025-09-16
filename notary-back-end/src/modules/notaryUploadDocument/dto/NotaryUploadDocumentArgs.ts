import AbstractArgs from '@common/dto/AbstractArgs';
import { ArgsType, Field } from '@nestjs/graphql';

@ArgsType()
export default class NotaryUploadDocumentArgs extends AbstractArgs {
  @Field({ nullable: true })
  details: string;
}
