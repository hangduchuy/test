import type { BondTypeValue } from 'components/ProfileContent/BondAndInsurance/types';
import type { ReactNode } from 'react';
import type { IUser as IMainUser } from 'services/graphql/_generated_/hooks-types';
import type { IAppointment } from 'types/appointments';
import type { ICommonPayload } from 'types/common';
import type { ICompany } from 'types/company';
import type { IInvoice } from 'types/invoice';
import type { ILocation, IUsersLocations } from 'types/location';
import type { NotaryDocumentType } from 'types/profile';
import type { IPriceSettings, IService } from 'types/services';
import type { IAddress, ITransaction } from 'types/transaction';
import type { IUserReview } from 'types/userReview';
import type { IWorkDay } from 'types/workday';

export enum RoleEnum {
  ADMIN = 'ADMIN',
  NOTARY = 'NOTARY',
  CLIENT = 'CLIENT',
  SIGNATORY = 'SIGNATORY',
}

export enum CompanyRoleEnum {
  ADMIN = 'ADMIN',
  REGULAR = 'REGULAR',
}

export enum UserStatusEnum {
  SENT = 'SENT',
  REGISTERED = 'REGISTERED',
  ACTIVE = 'ACTIVE',
  DISABLED = 'DISABLED',
}

export enum TokenType {
  REGISTER = 'signup',
  RESET_PASSWORD = 'reset-password',
}

export interface UserEmail {
  email: string;
}

export interface UserIdAndEmailResponse {
  id: string;
  username: string;
}

export interface UserPayload extends ICommonPayload, UserEmail {
  password: string;
  rememberMe?: boolean;
}

export interface IInviteUserPayload extends Record<string, any> {
  email: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  role?: RoleEnum | CompanyRoleEnum;
  company?: string;
  serviceTypes?: string[];
  isAdmin?: boolean;
}

export interface UserSignupPayload extends ICommonPayload {
  firstName: string;
  lastName: string;
  password: string;
  email: string;
  role: string;
}

export interface ResetPasswordPayload {
  password: string;
}

export interface TokenPayload {
  token: string;
  userId?: string;
  type: TokenType;
}

export interface LogoutPayload {
  redirectUrl?: string;
}

export interface IOtherEmailType {
  type: string;
  address: string;
  id?: string;
  priority?: number;
}

export enum ContactNumberType {
  CELL = 'CELL',
  PHONE = 'PHONE',
  FAX = 'FAX',
}

export interface IContactType {
  type: string;
  numberType: ContactNumberType;
  number: string;
  id?: string;
  priority?: number;
}

export interface IFileType {
  id: string;
  name: string;
  type: string;
  extension: string;
  path: string;
  pipeFrom: string;
  thumbnailPipeFrom: string;
  document?: string;
  user?: string;
}

export interface ICommissionDocumentDetails {
  commissionPeriod: string[];
  commissionNo: string;
  state: string;
  county: string;
}

export interface IBondDocumentDetails {
  company: string;
  policyEffectiveDate: string[];
  policyNo: string;
  bondType: BondTypeValue;
}

export interface IDocumentType<T = any> {
  id: string;
  type: NotaryDocumentType;
  files: IFileType[];
  details: T;
}

export type IUserAddress = Partial<IAddress>;

export interface IPaymentAddress extends IUserAddress {
  mailedCheck?: string;
  payableName?: string;
}
// Status : Active/Closed
// Reference #
// Text
// Description
// Text
// Created Date
// Date formatted like (Month DD, YYYY)
// Scheduled date for notarization
// Notary Name
// Summary of signatories (when transaction is first created there will be no signatories, they will be added after the transaction is created)
// Signatory Type
// Signatory Name

export type EmailNotificationType =
  | 'appointment'
  | 'assignment'
  | 'invoice'
  | 'payment'
  | 'profile'
  | 'transaction'
  | 'all';

export type EmailDisableType = {
  [K in EmailNotificationType]: boolean;
};

export interface IUser extends IUserAddress {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  otherEmails: IOtherEmailType[];
  contacts: IContactType[];
  role: RoleEnum;
  availability: IWorkDay[];
  company?: Partial<ICompany>;
  documents?: IDocumentType[];
  paymentDetail?: string;
  paymentAddress?: IPaymentAddress;
  docShippingAddress?: IUserAddress;
  notaryCommissionLicense?: File;
  backgroundCheckReport?: File;
  certifications?: File;
  taxInformation?: File;
  insurancePolicies?: File;
  status?: UserStatusEnum;
  avatar?: IFileType;
  reviewsReceived?: IUserReview[];
  reviewsWritten?: IUserReview[];
  availabilityTimezone?: string;
  isVerified?: boolean;
  transactions: ITransaction[];
  createdTransactions: ITransaction[];
  notaryTransactions: ITransaction[];
  appointments?: IAppointment[];
  invoices: IInvoice[];
  specificPrices?: IPriceSettings[];
  companyRole?: CompanyRoleEnum;
  usersLocations?: IUsersLocations[];
  /* Used in accounting page */
  total: number;
  paid: number;
  balance: number;
  appointmentCount: number;
  emailDisable?: EmailDisableType;
  /* Used for getting invite link */
  inviteUrl?: string;
  isAssignedTransaction?: boolean;
  mainLocation?: ILocation;
  ableScanDoc?: boolean;
  /* Used for getting notary */
  isAvailable?: boolean;
  notaryServiceTypes?: IService[];
  rating?: number;
  maximumDistance?: number;
}

export interface INotary extends IUser {
  transactionDistance: number;
}

export interface IGenerateUserListParams {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: RoleEnum;
}

export type TGenerateUserList = (...args: IGenerateUserListParams[]) => ReactNode | null;

export interface ICommonFilterObject {
  label: string;
  value: any;
  disabled?: boolean;
  name?: string;
}
export interface IMultipleFilterOptionsProps {
  main: ICommonFilterObject;
  options: ICommonFilterObject[];
  disabled?: boolean;
}

export interface IClientViewGeneralInfoValues {
  firstName: string;
  lastName: string;
  email?: string;
  contact: string;
  isAdmin: boolean;
}

export type IFullName = Pick<IMainUser, 'firstName' | 'lastName'>;

export type ICommonUser = IFullName & Pick<IMainUser, 'id' | 'email' | 'avatar' | 'createdAt'>;

export type ICommonUserAddress = Pick<IMainUser, 'address1' | 'address2' | 'city' | 'state'>;

export type IUserLocation = ICommonUserAddress & Pick<IMainUser, 'contacts'>;

export type IRowSignatory = IFullName & Pick<IMainUser, 'id' | 'email' | 'contacts'>;

export type IModalNotary = IUserLocation &
  ICommonUser &
  Pick<IMainUser, 'documents' | 'docShippingAddress' | 'paymentAddress' | 'rating'>;

export type ICommonUserWithContact = ICommonUser & Pick<IMainUser, 'contacts'>;
