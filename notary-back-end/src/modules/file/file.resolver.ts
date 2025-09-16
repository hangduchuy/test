import { Args, Query, Resolver } from '@nestjs/graphql';

import AbstractResolverFactory from '../../common/abstract.resolver';
import { ISignedUrlFileInput } from '../../interfaces';
import FileArgs from './dto/FileArgs';
import FileInput from './dto/FileInput';
import ManySignedUrlFileArgs from './dto/ManySignedUrlFileArgs';
import SignedUrlFileArgs from './dto/SignedUrlFileArgs';
import SignedUrlDto from './dto/SignedUrlFileDto';
import FileEntity from './file.entity';
import FileService from './file.service';

@Resolver(() => FileEntity)
export default class FileResolver extends AbstractResolverFactory(FileEntity, FileArgs, FileInput) {
  constructor(private readonly _fileService: FileService) {
    super(_fileService);
  }

  @Query(() => SignedUrlDto)
  async getSignedUrl(@Args({ type: () => SignedUrlFileArgs }) file: ISignedUrlFileInput): Promise<SignedUrlDto> {
    return this._fileService.createSignedUrl(file);
  }

  @Query(() => [SignedUrlDto])
  async getManySignedUrls(
    @Args({ type: () => ManySignedUrlFileArgs }) args: { fileList: ISignedUrlFileInput[] },
  ): Promise<SignedUrlDto[]> {
    // TODO: Refactor this function later
    const batchSize = 10;
    const result: SignedUrlDto[] = [];

    for (let i = 0; i < args.fileList.length; i += batchSize) {
      const batch = args.fileList.slice(i, i + batchSize);
      const batchResults = await Promise.all(batch.map((file) => this._fileService.createSignedUrl(file)));
      result.push(...batchResults);
    }

    return result;
  }
}
