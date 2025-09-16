import type { AxiosResponse } from 'axios';
import type { IEmailIdPair } from 'components/CreateTransactionWizard/types';
import { DocumentFileType } from 'constants/file';
import { ERRORS } from 'constants/notify';
import qs from 'qs';
import { AuthAction } from 'redux/actions';
import AuthSelectors from 'redux/auth/auth.selectors';
import storeRegistry from 'redux/storeRegistry';
import ApiEndpoint from 'services/api/apiEndpoint';
// eslint-disable-next-line import/no-cycle
import AuthService from 'services/api/auth.service';
import type { IInviteUserPayload } from 'types/user';
import { RoleEnum } from 'types/user';

import type { GeneralFunction, ICommonCallbackPayload } from '../types/common';
import type { GetEncryptedFilesLinks } from './types';
import { defaultNotification } from './utils';

export const convertExpireTime = (expiresIn?: string) => {
  if (expiresIn) {
    return Date.now() + parseFloat(expiresIn) * 1000;
  }
  return 0;
};

export const getFileViewUrl = (fileId: string, token: string, name?: string): string =>
  `${import.meta.env.VITE_BACKEND_URL}${ApiEndpoint.getDocument}${
    name ? `/${encodeURIComponent(name)}` : ''
  }?${qs.stringify({ token, id: fileId })}`;

export const getReturnedDocumentViewUrl = (fileId: string, token: string, name?: string): string =>
  `${import.meta.env.VITE_BACKEND_URL}${ApiEndpoint.getReturnedDocument}${
    name ? `/${encodeURIComponent(name)}` : ''
  }?${qs.stringify({ token, id: fileId })}`;

export const getReturnedDocumentDownloadUrl = (fileId: string, token: string): string =>
  `${import.meta.env.VITE_BACKEND_URL}${ApiEndpoint.downloadReturnedDocument}?${qs.stringify({ token, id: fileId })}`;

export const getFileDownloadUrl = (fileId: string, token: string): string =>
  `${import.meta.env.VITE_BACKEND_URL}${ApiEndpoint.downloadDocument}?${qs.stringify({ token, id: fileId })}`;

export const getNewAccessTokenUsingRefreshToken = (errorHandler?: GeneralFunction): Promise<AxiosResponse<any>> =>
  new Promise((resolve, reject) =>
    AuthService.getNewAccessToken()
      .then((response) => {
        const newAccessToken = response?.data?.accessToken;
        const newExpireTime = response?.data?.expiresIn;
        if (newAccessToken && newExpireTime) {
          storeRegistry.store.dispatch(AuthAction.userSignInSuccess(newAccessToken, convertExpireTime(newExpireTime)));
        }
        resolve(response);
      })
      .catch((error) => {
        // No refresh or client token available, we force user to login
        console.log('token invalidate');
        storeRegistry.store.dispatch(AuthAction.userSignOut());
        errorHandler?.(error);
        reject(error);
      }),
  );

export const getEncryptedFilesLinks: GetEncryptedFilesLinks = async (fileId, name, documentType) => {
  const thresholdBySecond = 0;
  const state = storeRegistry.store.getState();
  const { expires, accessToken } = AuthSelectors.selectAuth(state);
  let token = accessToken;
  if ((expires || 0) < Date.now() - thresholdBySecond * 1000) {
    const response = await getNewAccessTokenUsingRefreshToken();
    token = response.data.accessToken;
  }
  return new Promise((resolve) => {
    resolve({
      viewUrl:
        documentType === DocumentFileType.RETURNED_DOCUMENT
          ? getReturnedDocumentViewUrl(fileId, token || '', name)
          : getFileViewUrl(fileId, token || '', name),
      downloadUrl:
        documentType === DocumentFileType.RETURNED_DOCUMENT
          ? getReturnedDocumentDownloadUrl(fileId, token || '')
          : getFileDownloadUrl(fileId, token || ''),
    });
  });
};

export const createNewSignatory = async (
  newValue: IInviteUserPayload,
  reload: GeneralFunction,
  callbacks: ICommonCallbackPayload,
): Promise<string> => {
  // hard code for the role
  const submitValues = {
    firstName: newValue.firstName,
    lastName: newValue.lastName,
    email: newValue.email,
    contact: newValue.phone,
    role: RoleEnum.SIGNATORY,
  };

  try {
    const result = await AuthService.inviteUser(submitValues);
    defaultNotification({ success: 'User added successfully!' });
    callbacks.callbackOnSuccess?.();
    reload();
    return result.data.id;
  } catch (err: any) {
    let displayError = '';
    if (err.message.includes('is already in use')) {
      displayError = 'Email has already been used!';
    } else {
      displayError = ERRORS.DEFAULT_MUTATION_ERROR;
    }
    defaultNotification({
      failure: displayError,
    });
    callbacks.callbackOnFailure?.();
  }
  callbacks.callbackOnFinally?.();
  return '';
};

export const createNewSignatories = async (signatoriesInfos: IInviteUserPayload[]): Promise<IEmailIdPair[]> => {
  const promises = signatoriesInfos.map(async (signatoriesInfo) => {
    const submitValues = {
      firstName: signatoriesInfo.firstName,
      lastName: signatoriesInfo.lastName,
      email: signatoriesInfo.email,
      contact: signatoriesInfo.phone,
      role: RoleEnum.SIGNATORY,
    };

    try {
      const result = await AuthService.inviteUser(submitValues);
      return {
        id: result.data.id,
        email: signatoriesInfo.email,
      };
    } catch (err) {
      console.log(err);
      return {
        id: '',
        email: signatoriesInfo.email,
      };
    }
  });

  return Promise.all(promises);
};
