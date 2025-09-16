import type { DocumentFeedbackConstant } from '@common/constants';
import { AbstractDto } from '@common/dto/AbstractDto';
import type FileEntity from '@modules/file/file.entity';

import type ReturnedDocumentFeedbackEntity from '../returnedDocumentFeedback.entity';

export default class ReturnedDocumentFeedbackDto extends AbstractDto {
  status: DocumentFeedbackConstant.Status;

  user: string;

  notaryUploadDocument: string;

  content: string;

  files: FileEntity[];

  constructor(returnedDocumentFeedback: ReturnedDocumentFeedbackEntity) {
    super(returnedDocumentFeedback);

    this.status = returnedDocumentFeedback.status;
    this.user = returnedDocumentFeedback.user;
    this.notaryUploadDocument = returnedDocumentFeedback.notaryUploadDocument;
    this.content = returnedDocumentFeedback.content;
    this.files = returnedDocumentFeedback.files;
  }
}
