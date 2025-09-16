import { ArgsType, Field } from '@nestjs/graphql';

import SignedUrlFileInput from './SignedUrlFileInput';

@ArgsType()
export default class ManySignedUrlFileArgs {
  @Field(() => [SignedUrlFileInput])
  fileList: SignedUrlFileInput[];
}
