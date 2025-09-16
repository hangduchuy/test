import type { ICommonCallbackPayload } from 'types/common';

import { actionStringGenerator, createPayloadAction } from '../helpers';
import type { StandardAction } from '../types';
import type { IFileActionDispatchPayload, IUploadDocument, IUploadDocumentForNotary } from './types';

export default class FileAction {
  static TYPES = {
    // Async actions
    // -- Fetch file
    FETCH_FILE: actionStringGenerator('file', 'FETCH_FILE'),
    UPLOAD_FILE: actionStringGenerator('file', 'UPLOAD_FILE'),
    UPLOAD_DOCUMENT: actionStringGenerator('document', 'UPLOAD_DOCUMENT'),
    UPLOAD_RETURNED_DOCUMENT: actionStringGenerator('document', 'UPLOAD_RETURNED_DOCUMENT'),
    UPLOAD_RETURNED_DOCUMENT_FEEDBACK: actionStringGenerator('document', 'UPLOAD_RETURNED_DOCUMENT_FEEDBACK'),
  };

  // Upload file - placeholder => type: any
  static uploadFileStart = (
    data: IFileActionDispatchPayload,
    callback?: ICommonCallbackPayload,
  ): StandardAction<{ data: IFileActionDispatchPayload; callback?: ICommonCallbackPayload }> =>
    createPayloadAction(FileAction.TYPES.UPLOAD_FILE.START, { data, callback });

  static uploadFileSuccess = (): StandardAction => createPayloadAction(FileAction.TYPES.UPLOAD_FILE.SUCCESS);

  static uploadFileError = (error?: string): StandardAction =>
    createPayloadAction(FileAction.TYPES.UPLOAD_FILE.FAILURE, undefined, undefined, error);

  static uploadDocumentStart = (
    data: IUploadDocument,
    callback?: ICommonCallbackPayload,
  ): StandardAction<{ data: IUploadDocument; callback?: ICommonCallbackPayload }> =>
    createPayloadAction(FileAction.TYPES.UPLOAD_DOCUMENT.START, { data, callback });

  static uploadReturnedDocumentStart = (
    data: IUploadDocumentForNotary,
    callback?: ICommonCallbackPayload,
  ): StandardAction<{ data: IUploadDocumentForNotary; callback?: ICommonCallbackPayload }> =>
    createPayloadAction(FileAction.TYPES.UPLOAD_RETURNED_DOCUMENT.START, { data, callback });

  static uploadReturnedDocumentFeedbackStart = (
    data: IUploadDocumentForNotary,
    callback?: ICommonCallbackPayload,
  ): StandardAction<{ data: IUploadDocumentForNotary; callback?: ICommonCallbackPayload }> =>
    createPayloadAction(FileAction.TYPES.UPLOAD_RETURNED_DOCUMENT_FEEDBACK.START, { data, callback });
}
