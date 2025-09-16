import AbstractResolverFactory from '@common/abstract.resolver';
import FileEntity from '@modules/file/file.entity';
import FileService from '@modules/file/file.service';
import { UserEntity } from '@modules/user/user.entity';
import { UserService } from '@modules/user/user.service';
import { Parent, ResolveField, Resolver } from '@nestjs/graphql';

import ReturnedDocumentFeedbackArgs from './dto/ReturnedDocumentFeedbackArgs';
import ReturnedDocumentFeedbackInput from './dto/ReturnedDocumentFeedbackInput';
import ReturnedDocumentFeedbackEntity from './returnedDocumentFeedback.entity';
import ReturnedDocumentFeedbackService from './returnedDocumentFeedback.service';

@Resolver(() => ReturnedDocumentFeedbackEntity)
export default class ReturnedDocumentFeedbackResolver extends AbstractResolverFactory(
  ReturnedDocumentFeedbackEntity,
  ReturnedDocumentFeedbackArgs,
  ReturnedDocumentFeedbackInput,
) {
  constructor(
    private readonly _returnedDocumentFeedbackService: ReturnedDocumentFeedbackService,
    private readonly _userService: UserService,
    private readonly _fileService: FileService,
  ) {
    super(_returnedDocumentFeedbackService);
  }

  @ResolveField(() => UserEntity, { nullable: true })
  async user(@Parent() returnedDocumentFeedback: ReturnedDocumentFeedbackEntity) {
    return this._userService.findOne({ id: returnedDocumentFeedback.user });
  }

  @ResolveField(() => [FileEntity], { nullable: true })
  async files(@Parent() returnedDocumentFeedback: ReturnedDocumentFeedbackEntity) {
    return this._fileService.find({
      returnedDocumentFeedback: returnedDocumentFeedback.id,
    });
  }
}
