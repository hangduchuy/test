/* eslint-disable import/no-cycle */
/* eslint-disable no-param-reassign */
import type { AxiosError } from 'axios';
import axios from 'axios';
import qs from 'qs';
import AuthSelectors from 'redux/auth/auth.selectors';
import storeRegistry from 'redux/storeRegistry';
import { getNewAccessTokenUsingRefreshToken } from 'utils/authUtils';

import ApiEndpoint from './api/apiEndpoint';

const APIService = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

APIService.interceptors.request.use(
  async (request) => {
    const state = storeRegistry.store.getState();
    const { accessToken } = AuthSelectors.selectAuth(state);
    request.headers.Authorization = accessToken ? `Bearer ${accessToken}` : null;
    request.baseURL = import.meta.env.VITE_BACKEND_URL;
    request.paramsSerializer = (params) => qs.stringify(params);
    return request;
  },
  (error) => Promise.reject(error),
);

let retryTime = 0;
const RETRY_THRESHOLD = 3;
let isRefreshing = false;
const pendingRequests: {
  reject: (error: AxiosError | null) => void;
  resolve: (token: string | null) => void;
}[] = [];
const resolvePendingRequests = (error: AxiosError | null, token: string | null) => {
  pendingRequests.forEach((promise) => {
    if (error) {
      promise.reject(error);
    } else {
      promise.resolve(token);
    }
  });
  pendingRequests.length = 0; // Clear array
};
APIService.interceptors.response.use(
  (res) => {
    retryTime = 0;
    return res;
  },
  async (err) => {
    if (
      err.config &&
      err.response &&
      err.response.status === 401 &&
      retryTime < RETRY_THRESHOLD &&
      err.response?.data?.message.toLowerCase().includes('token expired')
    ) {
      const isRefreshTokenInvalid = err.config.url === ApiEndpoint.getNewAccessToken;
      if (isRefreshTokenInvalid) {
        const errorMessage = err.response?.data?.message;
        if (errorMessage) {
          err.message = errorMessage;
        }
        return Promise.reject(err);
      }
      retryTime += 1;
      const requestConfig = { ...err.config };
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          pendingRequests.push({ resolve, reject });
        })
          .then((newToken) => {
            requestConfig.headers.Authorization = `Bearer ${newToken}`;
            return APIService(requestConfig);
          })
          .catch((error) => Promise.reject(error));
      }
      isRefreshing = true;
      return new Promise((resolve, reject) =>
        getNewAccessTokenUsingRefreshToken()
          .then((response) => {
            const newToken = response?.data?.accessToken;
            requestConfig.headers.Authorization = newToken ? `Bearer ${newToken}` : null;
            if (pendingRequests.length > 0 && newToken) {
              resolvePendingRequests(null, newToken);
            }
            resolve(APIService(requestConfig));
          })
          .catch((error) => {
            resolvePendingRequests(error, null);
            reject(error);
          })
          .finally(() => {
            isRefreshing = false;
          }),
      );
    }
    const errorMessage = err.response?.data?.message;
    if (errorMessage) {
      err.message = errorMessage;
    }
    return Promise.reject(err);
  },
);

export default APIService;
