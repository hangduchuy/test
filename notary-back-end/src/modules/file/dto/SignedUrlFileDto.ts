'use strict';

import { Field, ObjectType } from '@nestjs/graphql';

import { ISignedUrlDto } from '../../../interfaces';

@ObjectType('SignedUrlFile')
export default class SignedUrlDto implements ISignedUrlDto {
  @Field()
  id?: string;

  @Field(() => Boolean)
  success: boolean;

  @Field(() => [String])
  urls: string[];

  @Field(() => String)
  thumbnailUrl?: string;

  @Field({ nullable: true })
  pipeFrom?: string;

  @Field({ nullable: true })
  thumbnailPipeFrom?: string;

  @Field({ nullable: true })
  path?: string;

  @Field({ nullable: true })
  error?: string;

  @Field({ nullable: true })
  documentId?: string;

  @Field({ nullable: true })
  order?: number;

  constructor(signedUrlFile: ISignedUrlDto) {
    this.id = signedUrlFile.id;
    this.success = signedUrlFile.success;
    this.urls = signedUrlFile.urls;
    this.thumbnailUrl = signedUrlFile.thumbnailUrl;
    this.pipeFrom = signedUrlFile.pipeFrom;
    this.thumbnailPipeFrom = signedUrlFile.thumbnailPipeFrom;
    this.path = signedUrlFile.path;
    this.error = signedUrlFile.error;
    this.documentId = signedUrlFile.documentId;
    this.order = signedUrlFile.order;
  }
}
