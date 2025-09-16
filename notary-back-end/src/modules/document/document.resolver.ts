import { IDataLoaders } from '@common/types';
import { Loaders } from '@decorators/loader.decorator';
import { Parent, ResolveField, Resolver } from '@nestjs/graphql';

import AbstractResolverFactory from '../../common/abstract.resolver';
import FileService from '../file/file.service';
import DocumentEntity from './document.entity';
import DocumentService from './document.service';
import DocumentArgs from './dto/DocumentArgs';
import DocumentInput from './dto/DocumentInput';

@Resolver(() => DocumentEntity)
export default class DocumentResolver extends AbstractResolverFactory(DocumentEntity, DocumentArgs, DocumentInput) {
  constructor(
    private readonly _documentService: DocumentService,
    private readonly _fileService: FileService,
  ) {
    super(_documentService);
  }

  @ResolveField()
  async files(@Parent() document: DocumentEntity, @Loaders() loaders: IDataLoaders) {
    return loaders.file.getByDocumentIds.load(document.id);
  }
}
