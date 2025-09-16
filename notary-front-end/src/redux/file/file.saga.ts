import { all, call, fork, put, takeEvery } from 'redux-saga/effects';
import FileService from 'services/api/file.service';
import type { ICommonCallbackPayload } from 'types/common';

import { getErrorMessage } from '../../utils';
import type { StandardAction } from '../types';
import FileAction from './file.actions';
import type { IFileActionDispatchPayload, IUploadDocument, IUploadDocumentForNotary } from './types';

const { UPLOAD_FILE, UPLOAD_DOCUMENT, UPLOAD_RETURNED_DOCUMENT, UPLOAD_RETURNED_DOCUMENT_FEEDBACK } = FileAction.TYPES;

// placeholder for update file saga
function* uploadFile(action: StandardAction<{ data: IFileActionDispatchPayload; callback?: ICommonCallbackPayload }>) {
  const { payload } = action;
  if (payload) {
    try {
      if (payload.data.files.length) {
        yield call(FileService.uploadFile, payload.data);
        yield put(FileAction.uploadFileSuccess());
        payload.callback?.callbackOnSuccess?.();
      } else {
        payload.callback?.callbackOnFailure?.("File's size is too large");
      }
    } catch (error) {
      // notification.error({
      //   message: error,
      // });
      const errorMessage = getErrorMessage(error);
      payload.callback?.callbackOnFailure?.(errorMessage);
      yield put(FileAction.uploadFileError(errorMessage));
    }
  }
}

function* uploadDocument(
  action: StandardAction<{ data: IUploadDocument; callback?: ICommonCallbackPayload }>,
): Generator<any, any, any> {
  const { payload } = action;
  if (payload) {
    try {
      if (payload.data.files.length) {
        yield call(FileService.uploadTransactionDocument, payload.data);
        yield put(FileAction.uploadFileSuccess());
        payload.callback?.callbackOnSuccess?.();
      } else {
        payload.callback?.callbackOnFailure?.("File's size is too large");
      }
    } catch (error) {
      // notification.error({
      //   message: error,
      // });
      const errorMessage = getErrorMessage(error);
      payload.callback?.callbackOnFailure?.(errorMessage);
      yield put(FileAction.uploadFileError(errorMessage));
    }
  }
}
function* uploadReturnedDocument(
  action: StandardAction<{ data: IUploadDocumentForNotary; callback?: ICommonCallbackPayload }>,
): Generator<any, any, any> {
  const { payload } = action;
  if (payload) {
    try {
      if (payload.data.files.length) {
        yield call(FileService.uploadReturnDocumentForNotary, payload.data);
        yield put(FileAction.uploadFileSuccess());
        payload.callback?.callbackOnSuccess?.();
      } else {
        payload.callback?.callbackOnFailure?.("File's size is too large");
      }
    } catch (error) {
      const errorMessage = getErrorMessage(error);
      payload.callback?.callbackOnFailure?.(errorMessage);
      yield put(FileAction.uploadFileError(errorMessage));
    }
  }
}

function* uploadReturnedDocumentFeedback(
  action: StandardAction<{ data: IUploadDocumentForNotary; callback?: ICommonCallbackPayload }>,
): Generator<any, any, any> {
  const { payload } = action;
  if (payload) {
    try {
      if (payload.data.files) {
        yield call(FileService.uploadReturnDocumentFeedbackForNotary, payload.data);
        yield put(FileAction.uploadFileSuccess());
        payload.callback?.callbackOnSuccess?.();
      } else {
        payload.callback?.callbackOnFailure?.("File's size is too large");
      }
    } catch (error) {
      const errorMessage = getErrorMessage(error);
      payload.callback?.callbackOnFailure?.(errorMessage);
      yield put(FileAction.uploadFileError(errorMessage));
    }
  }
}

function* watchUploadFile() {
  yield takeEvery(UPLOAD_FILE.START, uploadFile);
  yield takeEvery(UPLOAD_DOCUMENT.START, uploadDocument);
  yield takeEvery(UPLOAD_RETURNED_DOCUMENT.START, uploadReturnedDocument);
  yield takeEvery(UPLOAD_RETURNED_DOCUMENT_FEEDBACK.START, uploadReturnedDocumentFeedback);
}

export default function* rootSaga(): Generator {
  yield all([fork(watchUploadFile)]);
}
