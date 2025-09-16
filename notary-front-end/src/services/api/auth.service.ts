import type { AxiosResponse } from 'axios';
// eslint-disable-next-line import/no-cycle
import APIService from 'services/apiUtils';
import type { IUsersLocations } from 'types/location';
import type {
  CompanyRoleEnum,
  RoleEnum,
  TokenPayload,
  UserEmail,
  UserIdAndEmailResponse,
  UserPayload,
  UserSignupPayload,
} from 'types/user';

import ApiEndpoint from './apiEndpoint';

export interface IAuthInviteUser {
  email: string;
  role?: RoleEnum | CompanyRoleEnum;
  companyRole?: CompanyRoleEnum;
  serviceTypes?: { id: string }[];
  company?: { name: string };
  firstName?: string;
  lastName?: string;
  usersLocations?: Partial<IUsersLocations> & { location: string }[];
}

export default class AuthService {
  static signInWithEmailPassword(reqBody: UserPayload): Promise<AxiosResponse<UserPayload>> {
    return APIService.post<UserPayload>(ApiEndpoint.signIn, {
      email: reqBody.email,
      password: reqBody.password,
    });
  }

  static resetPassword(reqBody: UserEmail): Promise<AxiosResponse<UserEmail>> {
    return APIService.post<UserEmail>(ApiEndpoint.resetPassword, {
      email: reqBody.email,
    });
  }

  static inviteUser(reqBody: IAuthInviteUser): Promise<AxiosResponse<UserIdAndEmailResponse>> {
    return APIService.post<UserIdAndEmailResponse>(ApiEndpoint.inviteUser, {
      ...reqBody,
    });
  }

  static reInviteUser(reqBody: IAuthInviteUser): Promise<AxiosResponse<UserEmail>> {
    return APIService.post<UserEmail>(ApiEndpoint.reInviteUser, {
      ...reqBody,
    });
  }

  static verifyToken(reqBody: TokenPayload): Promise<AxiosResponse<{ message: string; email: string }>> {
    return APIService.post<TokenPayload, AxiosResponse<{ message: string; email: string }>>(
      ApiEndpoint.verifyToken,
      reqBody,
    );
  }

  static getNewAccessToken(): Promise<AxiosResponse<any>> {
    return APIService.post<string, AxiosResponse<any>>(ApiEndpoint.getNewAccessToken);
  }

  static logout(): Promise<AxiosResponse<any>> {
    return APIService.post<string, AxiosResponse<any>>(ApiEndpoint.signOut);
  }

  static signUpWithEmail(reqBody: UserSignupPayload): Promise<AxiosResponse<UserSignupPayload>> {
    return APIService.post<UserSignupPayload>(ApiEndpoint.signUp, {
      ...reqBody,
    });
  }
}
