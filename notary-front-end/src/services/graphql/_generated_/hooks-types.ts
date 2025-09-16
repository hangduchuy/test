import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
export type Maybe<T> = T;
export type InputMaybe<T> = T;
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> };
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };
export type MakeEmpty<T extends { [key: string]: unknown }, K extends keyof T> = { [_ in K]?: never };
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
const defaultOptions = {} as const;
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string };
  String: { input: string; output: string };
  Boolean: { input: boolean; output: boolean };
  Int: { input: number; output: number };
  Float: { input: number; output: number };
  DateTime: { input: string; output: string };
  JSON: { input: any; output: any };
  JSONObject: { input: { [key: string]: any }; output: { [key: string]: any } };
};

export enum ActivityLogEnum {
  CANCELLED = 'CANCELLED',
  CREATED = 'CREATED',
  FILE_ACTION = 'FILE_ACTION',
  MODIFIED = 'MODIFIED',
  STATUS = 'STATUS',
}

export type IAppointment = {
  address?: Maybe<Scalars['JSONObject']['output']>;
  assignedSignatories?: Maybe<Array<IUser>>;
  assignments?: Maybe<Array<IAssignment>>;
  autoAssignStatus?: Maybe<AutoAssignStatus>;
  autoGenShippingLabel: Scalars['Boolean']['output'];
  chatRoom?: Maybe<IChatRoom>;
  createdAt: Scalars['DateTime']['output'];
  date?: Maybe<Scalars['DateTime']['output']>;
  deletedAt?: Maybe<Scalars['DateTime']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  distance?: Maybe<Scalars['Float']['output']>;
  documentStatus?: Maybe<AppointmentDocumentStatus>;
  duration: Scalars['Float']['output'];
  files?: Maybe<Array<IFile>>;
  id: Scalars['String']['output'];
  labelFiles?: Maybe<Array<IFile>>;
  mainPrice?: Maybe<IPrice>;
  notary?: Maybe<IUser>;
  price: IPrice;
  ratings?: Maybe<Array<IUserRating>>;
  scannedFiles?: Maybe<Array<IFile>>;
  shippingOptions?: Maybe<Scalars['JSONObject']['output']>;
  signatoryTransactionType?: Maybe<ITransactionType>;
  status: AppointmentStatus;
  transaction?: Maybe<ITransaction>;
  type: ScheduledNotaryType;
  updatedAt?: Maybe<Scalars['DateTime']['output']>;
  uploadedFiles?: Maybe<Array<IFile>>;
};

export enum AppointmentDocumentStatus {
  ACCEPTED = 'ACCEPTED',
  MAILED = 'MAILED',
  NONE = 'NONE',
  REJECTED = 'REJECTED',
  SCANNED = 'SCANNED',
  UPLOADED = 'UPLOADED',
}

export type IAppointmentEntityPageDto = {
  data: Array<IAppointment>;
  meta: IPageMetaDto;
};

export type IAppointmentEntityWithCount = {
  count: Scalars['Int']['output'];
  data: Array<IAppointment>;
};

export type IAppointmentInput = {
  address?: InputMaybe<Scalars['JSONObject']['input']>;
  autoAssignStatus?: InputMaybe<Scalars['String']['input']>;
  autoGenShippingLabel?: InputMaybe<Scalars['Boolean']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  date?: InputMaybe<Scalars['DateTime']['input']>;
  description?: InputMaybe<Scalars['String']['input']>;
  documentStatus?: InputMaybe<AppointmentDocumentStatus>;
  duration?: InputMaybe<Scalars['Float']['input']>;
  fileIds?: InputMaybe<Array<Scalars['String']['input']>>;
  id?: InputMaybe<Scalars['String']['input']>;
  labelFileIds?: InputMaybe<Array<Scalars['String']['input']>>;
  notaryOffer?: InputMaybe<Scalars['Float']['input']>;
  scannedFileIds?: InputMaybe<Array<Scalars['String']['input']>>;
  shippingOptions?: InputMaybe<Scalars['JSONObject']['input']>;
  signatoryIds?: InputMaybe<Scalars['JSON']['input']>;
  signatoryTransactionType?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<AppointmentStatus>;
  transaction?: InputMaybe<Scalars['String']['input']>;
  type?: InputMaybe<ScheduledNotaryType>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IAppointmentSortFields = {
  createdAt?: InputMaybe<OrderConstant>;
  date?: InputMaybe<OrderConstant>;
  duration?: InputMaybe<OrderConstant>;
  id?: InputMaybe<OrderConstant>;
  location?: InputMaybe<OrderConstant>;
  status?: InputMaybe<OrderConstant>;
  type?: InputMaybe<OrderConstant>;
  updatedAt?: InputMaybe<OrderConstant>;
};

export enum AppointmentStatus {
  APPROVED = 'APPROVED',
  CANCELLED = 'CANCELLED',
  COMPLETED = 'COMPLETED',
  OPEN = 'OPEN',
  REQUESTED = 'REQUESTED',
}

export type IAssignment = {
  appointment?: Maybe<IAppointment>;
  createdAt: Scalars['DateTime']['output'];
  deletedAt?: Maybe<Scalars['DateTime']['output']>;
  id: Scalars['String']['output'];
  latestNegotiation?: Maybe<INegotiation>;
  /** Obtain all current appointment assignment negotiations */
  negotiations?: Maybe<Array<INegotiation>>;
  notary?: Maybe<IUser>;
  price: IPrice;
  status: AssignmentStatus;
  transaction?: Maybe<ITransaction>;
  updatedAt?: Maybe<Scalars['DateTime']['output']>;
};

export type IAssignmentEntityPageDto = {
  data: Array<IAssignment>;
  meta: IPageMetaDto;
};

export type IAssignmentEntityWithCount = {
  count: Scalars['Int']['output'];
  data: Array<IAssignment>;
};

export type IAssignmentInput = {
  appointment?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  notary?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<AssignmentStatus>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export enum AssignmentStatus {
  APPROVED = 'APPROVED',
  NEGOTIATING = 'NEGOTIATING',
  PENDING = 'PENDING',
  REJECTED = 'REJECTED',
}

export enum AutoAssignStatus {
  NONE = 'NONE',
  PAUSE = 'PAUSE',
  RUNNING = 'RUNNING',
}

export type IChangePasswordInput = {
  newPassword: Scalars['String']['input'];
  oldPassword: Scalars['String']['input'];
};

export type IChatRelation = {
  createdAt: Scalars['DateTime']['output'];
  deletedAt?: Maybe<Scalars['DateTime']['output']>;
  id: Scalars['String']['output'];
  leftTime?: Maybe<Scalars['DateTime']['output']>;
  updatedAt?: Maybe<Scalars['DateTime']['output']>;
  user?: Maybe<IUser>;
};

export type IChatRelationEntityPageDto = {
  data: Array<IChatRelation>;
  meta: IPageMetaDto;
};

export type IChatRelationEntityWithCount = {
  count: Scalars['Int']['output'];
  data: Array<IChatRelation>;
};

export type IChatRelationInput = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IChatRoom = {
  appointment?: Maybe<IAppointment>;
  chatRelations?: Maybe<Array<IChatRelation>>;
  createdAt: Scalars['DateTime']['output'];
  deletedAt?: Maybe<Scalars['DateTime']['output']>;
  id: Scalars['String']['output'];
  lastMessage?: Maybe<IMessage>;
  unreadMessagesCount: Scalars['Float']['output'];
  updatedAt?: Maybe<Scalars['DateTime']['output']>;
};

export type IChatRoomEntityPageDto = {
  data: Array<IChatRoom>;
  meta: IPageMetaDto;
};

export type IChatRoomEntityWithCount = {
  count: Scalars['Int']['output'];
  data: Array<IChatRoom>;
};

export type IChatRoomInput = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IChatRoomPagination = {
  data: Array<IChatRoom>;
  meta: IPageMetaDto;
};

export type ICompany = {
  address?: Maybe<Scalars['JSONObject']['output']>;
  appointmentCount: Scalars['Float']['output'];
  avatar?: Maybe<IFile>;
  balance: Scalars['Float']['output'];
  createdAt: Scalars['DateTime']['output'];
  deletedAt?: Maybe<Scalars['DateTime']['output']>;
  id: Scalars['String']['output'];
  locations?: Maybe<Array<ILocation>>;
  name: Scalars['String']['output'];
  paid: Scalars['Float']['output'];
  serviceTypes: Array<IServiceType>;
  specificPrices?: Maybe<Array<IPriceSetting>>;
  total: Scalars['Float']['output'];
  updatedAt?: Maybe<Scalars['DateTime']['output']>;
};

export type ICompanyServiceTypesArgs = {
  transactionType?: InputMaybe<Scalars['String']['input']>;
};

export type ICompanySpecificPricesArgs = {
  transactionType?: InputMaybe<Scalars['String']['input']>;
};

export type ICompanyEntityPageDto = {
  data: Array<ICompany>;
  meta: IPageMetaDto;
};

export type ICompanyEntityWithCount = {
  count: Scalars['Int']['output'];
  data: Array<ICompany>;
};

export type ICompanyInput = {
  address?: InputMaybe<Scalars['JSONObject']['input']>;
  avatar?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  serviceTypes?: InputMaybe<Array<IServiceTypeInput>>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type ICompanyPagination = {
  data: Array<ICompany>;
  meta: IPageMetaDto;
};

export enum CompanyRoleType {
  ADMIN = 'ADMIN',
  REGULAR = 'REGULAR',
}

export type ICompanySortFields = {
  appointmentCount?: InputMaybe<OrderConstant>;
  balance?: InputMaybe<OrderConstant>;
  createdAt?: InputMaybe<OrderConstant>;
  id?: InputMaybe<OrderConstant>;
  name?: InputMaybe<OrderConstant>;
  paid?: InputMaybe<OrderConstant>;
  total?: InputMaybe<OrderConstant>;
  updatedAt?: InputMaybe<OrderConstant>;
};

export type IContact = {
  createdAt: Scalars['DateTime']['output'];
  deletedAt?: Maybe<Scalars['DateTime']['output']>;
  id: Scalars['String']['output'];
  number?: Maybe<Scalars['String']['output']>;
  numberType?: Maybe<NumberType>;
  priority?: Maybe<Scalars['Int']['output']>;
  type?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['DateTime']['output']>;
};

export type IContactEntityPageDto = {
  data: Array<IContact>;
  meta: IPageMetaDto;
};

export type IContactEntityWithCount = {
  count: Scalars['Int']['output'];
  data: Array<IContact>;
};

export type IContactInput = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  number?: InputMaybe<Scalars['String']['input']>;
  numberType?: InputMaybe<NumberType>;
  priority?: InputMaybe<Scalars['Int']['input']>;
  type?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  user?: InputMaybe<Scalars['String']['input']>;
  userId?: InputMaybe<Scalars['String']['input']>;
};

export type ICreateAppointmentInput = {
  address: Scalars['JSONObject']['input'];
  autoGenShippingLabel?: InputMaybe<Scalars['Boolean']['input']>;
  date: Scalars['DateTime']['input'];
  description?: InputMaybe<Scalars['String']['input']>;
  fileIds?: InputMaybe<Array<Scalars['String']['input']>>;
  isSignatoryCreated?: InputMaybe<Scalars['Boolean']['input']>;
  notaryOffer?: InputMaybe<Scalars['Int']['input']>;
  shippingOptions?: InputMaybe<Scalars['JSONObject']['input']>;
  signatoryIds: Array<Scalars['String']['input']>;
  transactionId?: InputMaybe<Scalars['String']['input']>;
  transactionTypeId?: InputMaybe<Scalars['String']['input']>;
  type?: InputMaybe<ScheduledNotaryType>;
};

export type ICreateAssignmentInput = {
  appointmentId: Scalars['String']['input'];
  notaryId: Scalars['String']['input'];
};

export enum DateName {
  FRIDAY = 'FRIDAY',
  MONDAY = 'MONDAY',
  SATURDAY = 'SATURDAY',
  SUNDAY = 'SUNDAY',
  THURSDAY = 'THURSDAY',
  TUESDAY = 'TUESDAY',
  WEDNESDAY = 'WEDNESDAY',
}

export type IDocument = {
  createdAt: Scalars['DateTime']['output'];
  deletedAt?: Maybe<Scalars['DateTime']['output']>;
  details?: Maybe<Scalars['JSON']['output']>;
  files?: Maybe<Array<IFile>>;
  id: Scalars['String']['output'];
  status?: Maybe<DocumentStatus>;
  subType?: Maybe<DocumentSubType>;
  type?: Maybe<DocumentType>;
  updatedAt?: Maybe<Scalars['DateTime']['output']>;
};

export type IDocumentEntityPageDto = {
  data: Array<IDocument>;
  meta: IPageMetaDto;
};

export type IDocumentEntityWithCount = {
  count: Scalars['Int']['output'];
  data: Array<IDocument>;
};

export enum DocumentFeedbackStatus {
  ACCEPTED = 'ACCEPTED',
  REJECTED = 'REJECTED',
}

export type IDocumentInput = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  details?: InputMaybe<Scalars['JSONObject']['input']>;
  files?: InputMaybe<Array<IFileInput>>;
  id?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<DocumentStatus>;
  subType?: InputMaybe<DocumentSubType>;
  type?: InputMaybe<DocumentType>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  user?: InputMaybe<Scalars['String']['input']>;
};

export enum DocumentStatus {
  PENDING = 'PENDING',
  UNVERIFIED = 'UNVERIFIED',
  VERIFIED = 'VERIFIED',
}

export enum DocumentSubType {
  COMMON = 'COMMON',
  SCANNED = 'SCANNED',
  SHIPPING_LABEL = 'SHIPPING_LABEL',
}

export enum DocumentType {
  APPOINTMENT = 'APPOINTMENT',
  BOND = 'BOND',
  COMMISSION = 'COMMISSION',
  INSURANCE = 'INSURANCE',
  TRANSACTION = 'TRANSACTION',
}

export type IEmail = {
  address?: Maybe<Scalars['String']['output']>;
  createdAt: Scalars['DateTime']['output'];
  deletedAt?: Maybe<Scalars['DateTime']['output']>;
  id: Scalars['String']['output'];
  priority?: Maybe<Scalars['Int']['output']>;
  type?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['DateTime']['output']>;
};

export type IEmailEntityPageDto = {
  data: Array<IEmail>;
  meta: IPageMetaDto;
};

export type IEmailEntityWithCount = {
  count: Scalars['Int']['output'];
  data: Array<IEmail>;
};

export type IEmailInput = {
  address?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  priority?: InputMaybe<Scalars['Int']['input']>;
  type?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  user?: InputMaybe<Scalars['String']['input']>;
};

export type IFile = {
  createdAt: Scalars['DateTime']['output'];
  deletedAt?: Maybe<Scalars['DateTime']['output']>;
  details?: Maybe<Scalars['JSON']['output']>;
  extension?: Maybe<Scalars['String']['output']>;
  id: Scalars['String']['output'];
  name?: Maybe<Scalars['String']['output']>;
  order?: Maybe<Scalars['Float']['output']>;
  path?: Maybe<Scalars['String']['output']>;
  pipeFrom?: Maybe<Scalars['String']['output']>;
  size?: Maybe<Scalars['Float']['output']>;
  thumbnailPipeFrom?: Maybe<Scalars['String']['output']>;
  type?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['DateTime']['output']>;
};

export type IFileEntityPageDto = {
  data: Array<IFile>;
  meta: IPageMetaDto;
};

export type IFileEntityWithCount = {
  count: Scalars['Int']['output'];
  data: Array<IFile>;
};

export type IFileInput = {
  appointmentIds?: InputMaybe<Array<Scalars['String']['input']>>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  details?: InputMaybe<Scalars['JSON']['input']>;
  document?: InputMaybe<Scalars['String']['input']>;
  extension?: InputMaybe<Scalars['String']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  path?: InputMaybe<Scalars['String']['input']>;
  pipeFrom?: InputMaybe<Scalars['String']['input']>;
  size?: InputMaybe<Scalars['Float']['input']>;
  type?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  user?: InputMaybe<Scalars['String']['input']>;
};

export type IInvoice = {
  appointments: Array<IAppointment>;
  balance: Scalars['Float']['output'];
  company: ICompany;
  createdAt: Scalars['DateTime']['output'];
  deletedAt?: Maybe<Scalars['DateTime']['output']>;
  id: Scalars['String']['output'];
  invoiceDetails: Array<IInvoiceDetail>;
  invoiceId: Scalars['String']['output'];
  notary: IUser;
  numAppointments: Scalars['Float']['output'];
  paid: Scalars['Float']['output'];
  payments: Array<IPayment>;
  total: Scalars['Float']['output'];
  transaction: ITransaction;
  type: InvoiceType;
  updatedAt?: Maybe<Scalars['DateTime']['output']>;
};

export type IInvoiceDetail = {
  appointment?: Maybe<IAppointment>;
  createdAt: Scalars['DateTime']['output'];
  deletedAt?: Maybe<Scalars['DateTime']['output']>;
  fee: Scalars['Float']['output'];
  id: Scalars['String']['output'];
  updatedAt?: Maybe<Scalars['DateTime']['output']>;
};

export type IInvoiceDetailEntityPageDto = {
  data: Array<IInvoiceDetail>;
  meta: IPageMetaDto;
};

export type IInvoiceDetailEntityWithCount = {
  count: Scalars['Int']['output'];
  data: Array<IInvoiceDetail>;
};

export type IInvoiceDetailInput = {
  appointment?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  fee?: InputMaybe<Scalars['Float']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  invoice?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IInvoiceEntityPageDto = {
  data: Array<IInvoice>;
  meta: IPageMetaDto;
};

export type IInvoiceEntityWithCount = {
  count: Scalars['Int']['output'];
  data: Array<IInvoice>;
};

export type IInvoiceInput = {
  company?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  invoiceId?: InputMaybe<Scalars['String']['input']>;
  notary?: InputMaybe<Scalars['String']['input']>;
  transaction?: InputMaybe<Scalars['String']['input']>;
  type?: InputMaybe<InvoiceType>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IInvoiceSortFields = {
  balance?: InputMaybe<OrderConstant>;
  createdAt?: InputMaybe<OrderConstant>;
  id?: InputMaybe<OrderConstant>;
  numAppointments?: InputMaybe<OrderConstant>;
  paid?: InputMaybe<OrderConstant>;
  total?: InputMaybe<OrderConstant>;
  updatedAt?: InputMaybe<OrderConstant>;
};

export enum InvoiceType {
  CLIENT = 'CLIENT',
  NOTARY = 'NOTARY',
}

export type ILocation = {
  address?: Maybe<Scalars['JSONObject']['output']>;
  company?: Maybe<ICompany>;
  createdAt: Scalars['DateTime']['output'];
  deletedAt?: Maybe<Scalars['DateTime']['output']>;
  id: Scalars['String']['output'];
  name?: Maybe<Scalars['String']['output']>;
  number?: Maybe<Scalars['String']['output']>;
  returnShippingAccount?: Maybe<Scalars['JSONObject']['output']>;
  updatedAt?: Maybe<Scalars['DateTime']['output']>;
  usersLocations?: Maybe<Array<IUsersLocations>>;
};

export type ILocationUsersLocationsArgs = {
  user?: InputMaybe<Scalars['String']['input']>;
};

export type ILocationEntityPageDto = {
  data: Array<ILocation>;
  meta: IPageMetaDto;
};

export type ILocationEntityWithCount = {
  count: Scalars['Int']['output'];
  data: Array<ILocation>;
};

export type ILocationInput = {
  address?: InputMaybe<Scalars['JSONObject']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  number?: InputMaybe<Scalars['String']['input']>;
  returnShippingAccount?: InputMaybe<Scalars['JSONObject']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  usersLocations?: InputMaybe<Array<IUsersLocationsInput>>;
};

export enum LogLevelEnum {
  ERROR = 'ERROR',
  INFO = 'INFO',
  WARNING = 'WARNING',
}

export enum LogTypeEnum {
  APPOINTMENT = 'APPOINTMENT',
  DOCUMENT = 'DOCUMENT',
  GENERAL = 'GENERAL',
  TRANSACTION = 'TRANSACTION',
}

export type ILogger = {
  activityType?: Maybe<ActivityLogEnum>;
  createdAt: Scalars['DateTime']['output'];
  deletedAt?: Maybe<Scalars['DateTime']['output']>;
  details: Scalars['JSONObject']['output'];
  id: Scalars['String']['output'];
  level?: Maybe<LogLevelEnum>;
  transaction?: Maybe<ITransaction>;
  type?: Maybe<LogTypeEnum>;
  updatedAt?: Maybe<Scalars['DateTime']['output']>;
  user?: Maybe<IUser>;
};

export type ILoggerEntityPageDto = {
  data: Array<ILogger>;
  meta: IPageMetaDto;
};

export type ILoggerEntityWithCount = {
  count: Scalars['Int']['output'];
  data: Array<ILogger>;
};

export type ILoggerInput = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type ILoggerSortFields = {
  createdAt?: InputMaybe<OrderConstant>;
  id?: InputMaybe<OrderConstant>;
  updatedAt?: InputMaybe<OrderConstant>;
};

export type IManageResult = {
  affected?: Maybe<Scalars['Int']['output']>;
  message?: Maybe<Scalars['String']['output']>;
};

export type IMessage = {
  chatRoom: IChatRoom;
  createdAt: Scalars['String']['output'];
  deletedAt?: Maybe<Scalars['DateTime']['output']>;
  fileList?: Maybe<Array<ISignedUrlFile>>;
  files?: Maybe<Array<IFile>>;
  from: IUser;
  id: Scalars['String']['output'];
  message: Scalars['String']['output'];
  status: MessageStatusEnum;
  to?: Maybe<IUser>;
  updatedAt: Scalars['String']['output'];
};

export type IMessageEntityPageDto = {
  data: Array<IMessage>;
  meta: IPageMetaDto;
};

export type IMessageEntityWithCount = {
  count: Scalars['Int']['output'];
  data: Array<IMessage>;
};

export type IMessageInput = {
  appointment?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  from?: InputMaybe<Scalars['String']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  message?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<MessageStatusEnum>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export enum MessageStatusEnum {
  READ = 'READ',
  REVOKED = 'REVOKED',
  UNREAD = 'UNREAD',
}

export type IMutation = {
  assignSignatoriesToTransaction: ITransaction;
  assignTransaction: ITransaction;
  autoGenInvoice: Scalars['String']['output'];
  cancelFavorsPartner: Scalars['String']['output'];
  changePassword: IUser;
  createAppointment?: Maybe<IAppointment>;
  createAppointmentEntity: IAppointment;
  createAssignmentEntity: IAssignment;
  createChatRelationEntity: IChatRelation;
  createChatRoomEntity: IChatRoom;
  createCompanyEntity: ICompany;
  createContactEntity: IContact;
  createDocumentEntity: IDocument;
  createEmailEntity: IEmail;
  createFileEntity: IFile;
  createInvoiceDetailEntity: IInvoiceDetail;
  createInvoiceEntity: IInvoice;
  createLocationEntity: ILocation;
  createLoggerEntity: ILogger;
  createManyAppointmentEntity?: Maybe<Array<IAppointment>>;
  createManyAssignmentEntity?: Maybe<Array<IAssignment>>;
  createManyChatRelationEntity: Array<IChatRelation>;
  createManyChatRoomEntity: Array<IChatRoom>;
  createManyCompanyEntity: Array<ICompany>;
  createManyContactEntity: Array<IContact>;
  createManyDocumentEntity: Array<IDocument>;
  createManyEmailEntity: Array<IEmail>;
  createManyFileEntity: Array<IFile>;
  createManyInvoiceDetailEntity: Array<IInvoiceDetail>;
  createManyInvoiceEntity: Array<IInvoice>;
  createManyLocationEntity: Array<ILocation>;
  createManyLoggerEntity: Array<ILogger>;
  createManyMessageEntity: Array<IMessage>;
  createManyNegotiationEntity: Array<INegotiation>;
  createManyNotaryUploadDocumentEntity: Array<INotaryUploadDocument>;
  createManyPaymentEntity: Array<IPayment>;
  createManyPriceEntity: Array<IPrice>;
  createManyPriceSettingEntity: Array<IPriceSetting>;
  createManyReturnedDocumentFeedbackEntity: Array<IReturnedDocumentFeedback>;
  createManyServiceTypeEntity: Array<IServiceType>;
  createManyTransactionEntity: Array<ITransaction>;
  createManyTransactionTypeEntity: Array<ITransactionType>;
  createManyUserEntity: Array<IUser>;
  createManyUserFavoriteEntity: Array<IUserFavorite>;
  createManyUserGroupEntity: Array<IUserGroup>;
  createManyUserRatingEntity: Array<IUserRating>;
  createManyUserReviewEntity: Array<IUserReview>;
  createManyUserToGroupEntity: Array<IUserToGroup>;
  createManyUsersLocationsEntity: Array<IUsersLocations>;
  createManyWorkdayEntity: Array<IWorkday>;
  createManyWorktimeEntity: Array<IWorktime>;
  createMessageEntity: IMessage;
  createNegotiationEntity: INegotiation;
  createNotaryServiceType: IUser;
  createNotaryUploadDocumentEntity: INotaryUploadDocument;
  createOrUpdateManyReviews: Array<IUserReview>;
  createOrUpdateManyUsersLocationsEntity: Array<IUsersLocations>;
  createOrUpdateReview: IUserReview;
  createOrUpdateUsersLocationsEntity: IUsersLocations;
  createPaymentEntity: IPayment;
  createPriceEntity: IPrice;
  createPriceSettingEntity: IPriceSetting;
  createReturnedDocumentFeedbackEntity: IReturnedDocumentFeedback;
  createServiceTypeEntity: IServiceType;
  createTransactionEntity: ITransaction;
  createTransactionTypeEntity: ITransactionType;
  createUserEntity: IUser;
  createUserFavoriteEntity: IUserFavorite;
  createUserGroupEntity: IUserGroup;
  createUserRatingEntity: IUserRating;
  createUserReviewEntity: IUserReview;
  createUserToGroupEntity: IUserToGroup;
  createUsersLocationsEntity: IUsersLocations;
  createWorkdayEntity: IWorkday;
  createWorktimeEntity: IWorktime;
  deleteAppointmentEntity: IManageResult;
  deleteAssignmentEntity: IManageResult;
  deleteChatRelationEntity: IManageResult;
  deleteChatRoomEntity: IManageResult;
  deleteCompanyEntity: IManageResult;
  deleteContactEntity: IManageResult;
  deleteDocumentEntity: IManageResult;
  deleteEmailEntity: IManageResult;
  deleteFileEntity: IManageResult;
  deleteInvoiceDetailEntity: IManageResult;
  deleteInvoiceEntity: IManageResult;
  deleteLocationEntity: IManageResult;
  deleteLoggerEntity: IManageResult;
  deleteManyAppointmentEntity: IManageResult;
  deleteManyAssignmentEntity: IManageResult;
  deleteManyChatRelationEntity: IManageResult;
  deleteManyChatRoomEntity: IManageResult;
  deleteManyCompanyEntity: IManageResult;
  deleteManyContactEntity: IManageResult;
  deleteManyDocumentEntity: IManageResult;
  deleteManyEmailEntity: IManageResult;
  deleteManyFileEntity: IManageResult;
  deleteManyInvoiceDetailEntity: IManageResult;
  deleteManyInvoiceEntity: IManageResult;
  deleteManyLocationEntity: IManageResult;
  deleteManyLoggerEntity: IManageResult;
  deleteManyMessageEntity: IManageResult;
  deleteManyNegotiationEntity: IManageResult;
  deleteManyNotaryUploadDocumentEntity: IManageResult;
  deleteManyPaymentEntity: IManageResult;
  deleteManyPriceEntity: IManageResult;
  deleteManyPriceSettingEntity: IManageResult;
  deleteManyReturnedDocumentFeedbackEntity: IManageResult;
  deleteManyServiceTypeEntity: IManageResult;
  deleteManyTransactionEntity: IManageResult;
  deleteManyTransactionTypeEntity: IManageResult;
  deleteManyUserEntity: IManageResult;
  deleteManyUserFavoriteEntity: IManageResult;
  deleteManyUserGroupEntity: IManageResult;
  deleteManyUserRatingEntity: IManageResult;
  deleteManyUserReviewEntity: IManageResult;
  deleteManyUserToGroupEntity: IManageResult;
  deleteManyUsersLocationsEntity: IManageResult;
  deleteManyWorkdayEntity: IManageResult;
  deleteManyWorktimeEntity: IManageResult;
  deleteMessageEntity: IManageResult;
  deleteNegotiationEntity: IManageResult;
  deleteNotaryUploadDocumentEntity: IManageResult;
  deleteNotification: Scalars['Float']['output'];
  deletePaymentEntity: IManageResult;
  deletePriceEntity: IManageResult;
  deletePriceSettingEntity: IManageResult;
  deleteReturnedDocumentFeedbackEntity: IManageResult;
  deleteServiceTypeEntity: IManageResult;
  deleteTransactionEntity: IManageResult;
  deleteTransactionTypeEntity: IManageResult;
  deleteUserEntity: IManageResult;
  deleteUserFavoriteEntity: IManageResult;
  deleteUserGroupEntity: IManageResult;
  deleteUserRatingEntity: IManageResult;
  deleteUserReviewEntity: IManageResult;
  deleteUserToGroupEntity: IManageResult;
  deleteUsersLocationsEntity: IManageResult;
  deleteWorkdayEntity: IManageResult;
  deleteWorktimeEntity: IManageResult;
  disassociateSignatoriesFromTransaction: ITransaction;
  enableUserEntity: IUser;
  favorsPartner: IUserFavorite;
  generateShippingLabel: IDocument;
  joinChatRoom: IChatRelation;
  leaveChatRoom: IChatRelation;
  ratePartnerAfterJob: IUserRating;
  readMessages: Scalars['String']['output'];
  registerNotificationDevice: IOkResponse;
  removeAssignTransaction: ITransaction;
  requestNotary: IOkResponse;
  restoreAppointmentEntity: IManageResult;
  restoreAssignmentEntity: IManageResult;
  restoreChatRelationEntity: IManageResult;
  restoreChatRoomEntity: IManageResult;
  restoreCompanyEntity: IManageResult;
  restoreContactEntity: IManageResult;
  restoreDocumentEntity: IManageResult;
  restoreEmailEntity: IManageResult;
  restoreFileEntity: IManageResult;
  restoreInvoiceDetailEntity: IManageResult;
  restoreInvoiceEntity: IManageResult;
  restoreLocationEntity: IManageResult;
  restoreLoggerEntity: IManageResult;
  restoreMessageEntity: IManageResult;
  restoreNegotiationEntity: IManageResult;
  restoreNotaryUploadDocumentEntity: IManageResult;
  restorePaymentEntity: IManageResult;
  restorePriceEntity: IManageResult;
  restorePriceSettingEntity: IManageResult;
  restoreReturnedDocumentFeedbackEntity: IManageResult;
  restoreServiceTypeEntity: IManageResult;
  restoreTransactionEntity: IManageResult;
  restoreTransactionTypeEntity: IManageResult;
  restoreUserEntity: IManageResult;
  restoreUserFavoriteEntity: IManageResult;
  restoreUserGroupEntity: IManageResult;
  restoreUserRatingEntity: IManageResult;
  restoreUserReviewEntity: IManageResult;
  restoreUserToGroupEntity: IManageResult;
  restoreUsersLocationsEntity: IManageResult;
  restoreWorkdayEntity: IManageResult;
  restoreWorktimeEntity: IManageResult;
  sendMessage: IMessage;
  signUpUserEntity: IUser;
  unregisterNotificationDevice: IOkResponse;
  updateAppointment: IAppointment;
  /** @deprecated Use updateAppointment instead */
  updateAppointmentEntity: IAppointment;
  updateAssignmentEntity: IAssignment;
  updateChatRelationEntity: IChatRelation;
  updateChatRoomEntity: IChatRoom;
  updateCompanyEntity: ICompany;
  updateContactEntity: IContact;
  updateDocumentEntity: IDocument;
  updateEmailEntity: IEmail;
  updateFileEntity: IFile;
  updateInvoiceDetailEntity: IInvoiceDetail;
  updateInvoiceEntity: IInvoice;
  updateLocationEntity: ILocation;
  updateLoggerEntity: ILogger;
  updateManyAppointmentEntity: Array<IAppointment>;
  updateManyAssignmentEntity: Array<IAssignment>;
  updateManyChatRelationEntity: Array<IChatRelation>;
  updateManyChatRoomEntity: Array<IChatRoom>;
  updateManyCompanyEntity: Array<ICompany>;
  updateManyContactEntity: Array<IContact>;
  updateManyDocumentEntity: Array<IDocument>;
  updateManyEmailEntity: Array<IEmail>;
  updateManyFileEntity: Array<IFile>;
  updateManyInvoiceDetailEntity: Array<IInvoiceDetail>;
  updateManyInvoiceEntity: Array<IInvoice>;
  updateManyLocationEntity: Array<ILocation>;
  updateManyLoggerEntity: Array<ILogger>;
  updateManyMessageEntity: Array<IMessage>;
  updateManyNegotiationEntity: Array<INegotiation>;
  updateManyNotaryUploadDocumentEntity: Array<INotaryUploadDocument>;
  updateManyPaymentEntity: Array<IPayment>;
  updateManyPriceEntity: Array<IPrice>;
  updateManyPriceSettingEntity: Array<IPriceSetting>;
  updateManyReturnedDocumentFeedbackEntity: Array<IReturnedDocumentFeedback>;
  updateManyServiceTypeEntity: Array<IServiceType>;
  updateManyTransactionEntity: Array<ITransaction>;
  updateManyTransactionTypeEntity: Array<ITransactionType>;
  updateManyUserEntity: Array<IUser>;
  updateManyUserFavoriteEntity: Array<IUserFavorite>;
  updateManyUserGroupEntity: Array<IUserGroup>;
  updateManyUserRatingEntity: Array<IUserRating>;
  updateManyUserReviewEntity: Array<IUserReview>;
  updateManyUserToGroupEntity: Array<IUserToGroup>;
  updateManyUsersLocationsEntity: Array<IUsersLocations>;
  updateManyWorkdayEntity: Array<IWorkday>;
  updateManyWorktimeEntity: Array<IWorktime>;
  updateMe: IUser;
  updateMessageEntity: IMessage;
  updateNegotiationEntity: INegotiation;
  updateNotaryUploadDocumentEntity: INotaryUploadDocument;
  updateNotification: Array<INotification>;
  updatePaymentEntity: IPayment;
  updatePriceEntity: IPrice;
  updatePriceSettingEntity: IPriceSetting;
  updateReturnedDocumentFeedbackEntity: IReturnedDocumentFeedback;
  updateServiceTypeEntity: IServiceType;
  updateTransactionEntity: ITransaction;
  updateTransactionTypeEntity: ITransactionType;
  updateUserEntity: IUser;
  updateUserFavoriteEntity: IUserFavorite;
  updateUserGroupEntity: IUserGroup;
  updateUserRatingEntity: IUserRating;
  updateUserReviewEntity: IUserReview;
  updateUserToGroupEntity: IUserToGroup;
  updateUsersLocationsEntity: IUsersLocations;
  updateWorkdayEntity: IWorkday;
  updateWorktimeEntity: IWorktime;
  userJoinGroup: Scalars['Boolean']['output'];
  userLeaveGroup: Scalars['Boolean']['output'];
  validateShippingAccountNumber: Scalars['String']['output'];
};

export type IMutationAssignSignatoriesToTransactionArgs = {
  signatoryIds: Array<Scalars['String']['input']>;
  transaction: Scalars['String']['input'];
};

export type IMutationAssignTransactionArgs = {
  assigner: Scalars['String']['input'];
  transaction: Scalars['String']['input'];
};

export type IMutationCancelFavorsPartnerArgs = {
  favoredUser: Scalars['String']['input'];
};

export type IMutationChangePasswordArgs = {
  data: IChangePasswordInput;
};

export type IMutationCreateAppointmentArgs = {
  input: ICreateAppointmentInput;
};

export type IMutationCreateAppointmentEntityArgs = {
  doc: IAppointmentInput;
};

export type IMutationCreateAssignmentEntityArgs = {
  doc: IAssignmentInput;
};

export type IMutationCreateChatRelationEntityArgs = {
  doc: IChatRelationInput;
};

export type IMutationCreateChatRoomEntityArgs = {
  doc: IChatRoomInput;
};

export type IMutationCreateCompanyEntityArgs = {
  doc: ICompanyInput;
};

export type IMutationCreateContactEntityArgs = {
  doc: IContactInput;
};

export type IMutationCreateDocumentEntityArgs = {
  doc: IDocumentInput;
};

export type IMutationCreateEmailEntityArgs = {
  doc: IEmailInput;
};

export type IMutationCreateFileEntityArgs = {
  doc: IFileInput;
};

export type IMutationCreateInvoiceDetailEntityArgs = {
  doc: IInvoiceDetailInput;
};

export type IMutationCreateInvoiceEntityArgs = {
  doc: IInvoiceInput;
};

export type IMutationCreateLocationEntityArgs = {
  doc: ILocationInput;
};

export type IMutationCreateLoggerEntityArgs = {
  doc: ILoggerInput;
};

export type IMutationCreateManyAppointmentEntityArgs = {
  doc: Array<IAppointmentInput>;
};

export type IMutationCreateManyAssignmentEntityArgs = {
  doc: Array<IAssignmentInput>;
};

export type IMutationCreateManyChatRelationEntityArgs = {
  doc: Array<IChatRelationInput>;
};

export type IMutationCreateManyChatRoomEntityArgs = {
  doc: Array<IChatRoomInput>;
};

export type IMutationCreateManyCompanyEntityArgs = {
  doc: Array<ICompanyInput>;
};

export type IMutationCreateManyContactEntityArgs = {
  doc: Array<IContactInput>;
};

export type IMutationCreateManyDocumentEntityArgs = {
  doc: Array<IDocumentInput>;
};

export type IMutationCreateManyEmailEntityArgs = {
  doc: Array<IEmailInput>;
};

export type IMutationCreateManyFileEntityArgs = {
  doc: Array<IFileInput>;
};

export type IMutationCreateManyInvoiceDetailEntityArgs = {
  doc: Array<IInvoiceDetailInput>;
};

export type IMutationCreateManyInvoiceEntityArgs = {
  doc: Array<IInvoiceInput>;
};

export type IMutationCreateManyLocationEntityArgs = {
  doc: Array<ILocationInput>;
};

export type IMutationCreateManyLoggerEntityArgs = {
  doc: Array<ILoggerInput>;
};

export type IMutationCreateManyMessageEntityArgs = {
  doc: Array<IMessageInput>;
};

export type IMutationCreateManyNegotiationEntityArgs = {
  doc: Array<INegotiationInput>;
};

export type IMutationCreateManyNotaryUploadDocumentEntityArgs = {
  doc: Array<INotaryUploadDocumentInput>;
};

export type IMutationCreateManyPaymentEntityArgs = {
  doc: Array<IPaymentInput>;
};

export type IMutationCreateManyPriceEntityArgs = {
  doc: Array<IPriceInput>;
};

export type IMutationCreateManyPriceSettingEntityArgs = {
  doc: Array<IPriceSettingInput>;
};

export type IMutationCreateManyReturnedDocumentFeedbackEntityArgs = {
  doc: Array<IReturnedDocumentFeedbackInput>;
};

export type IMutationCreateManyServiceTypeEntityArgs = {
  doc: Array<IServiceTypeInput>;
};

export type IMutationCreateManyTransactionEntityArgs = {
  doc: Array<ITransactionInput>;
};

export type IMutationCreateManyTransactionTypeEntityArgs = {
  doc: Array<ITransactionTypeInput>;
};

export type IMutationCreateManyUserEntityArgs = {
  doc: Array<IUserInput>;
};

export type IMutationCreateManyUserFavoriteEntityArgs = {
  doc: Array<IUserFavoriteInput>;
};

export type IMutationCreateManyUserGroupEntityArgs = {
  doc: Array<IUserGroupInput>;
};

export type IMutationCreateManyUserRatingEntityArgs = {
  doc: Array<IUserRatingInput>;
};

export type IMutationCreateManyUserReviewEntityArgs = {
  doc: Array<IUserReviewInput>;
};

export type IMutationCreateManyUserToGroupEntityArgs = {
  doc: Array<IUserToGroupInput>;
};

export type IMutationCreateManyUsersLocationsEntityArgs = {
  doc: Array<IUsersLocationsInput>;
};

export type IMutationCreateManyWorkdayEntityArgs = {
  doc: Array<IWorkdayInput>;
};

export type IMutationCreateManyWorktimeEntityArgs = {
  doc: Array<IWorktimeInput>;
};

export type IMutationCreateMessageEntityArgs = {
  doc: IMessageInput;
};

export type IMutationCreateNegotiationEntityArgs = {
  doc: INegotiationInput;
};

export type IMutationCreateNotaryServiceTypeArgs = {
  doc: IUserInput;
  filter: IUserInput;
};

export type IMutationCreateNotaryUploadDocumentEntityArgs = {
  doc: INotaryUploadDocumentInput;
};

export type IMutationCreateOrUpdateManyReviewsArgs = {
  reviewInputs: Array<IUserReviewInput>;
};

export type IMutationCreateOrUpdateManyUsersLocationsEntityArgs = {
  filters: Array<IUsersLocationsInput>;
  updatedDocs: Array<IUsersLocationsInput>;
};

export type IMutationCreateOrUpdateReviewArgs = {
  reviewInput: IUserReviewInput;
};

export type IMutationCreateOrUpdateUsersLocationsEntityArgs = {
  filter: IUsersLocationsInput;
  updatedDoc: IUsersLocationsInput;
};

export type IMutationCreatePaymentEntityArgs = {
  doc: IPaymentInput;
};

export type IMutationCreatePriceEntityArgs = {
  doc: IPriceInput;
};

export type IMutationCreatePriceSettingEntityArgs = {
  doc: IPriceSettingInput;
};

export type IMutationCreateReturnedDocumentFeedbackEntityArgs = {
  doc: IReturnedDocumentFeedbackInput;
};

export type IMutationCreateServiceTypeEntityArgs = {
  doc: IServiceTypeInput;
};

export type IMutationCreateTransactionEntityArgs = {
  doc: ITransactionInput;
};

export type IMutationCreateTransactionTypeEntityArgs = {
  doc: ITransactionTypeInput;
};

export type IMutationCreateUserEntityArgs = {
  doc: IUserInput;
};

export type IMutationCreateUserFavoriteEntityArgs = {
  doc: IUserFavoriteInput;
};

export type IMutationCreateUserGroupEntityArgs = {
  doc: IUserGroupInput;
};

export type IMutationCreateUserRatingEntityArgs = {
  doc: IUserRatingInput;
};

export type IMutationCreateUserReviewEntityArgs = {
  doc: IUserReviewInput;
};

export type IMutationCreateUserToGroupEntityArgs = {
  doc: IUserToGroupInput;
};

export type IMutationCreateUsersLocationsEntityArgs = {
  doc: IUsersLocationsInput;
};

export type IMutationCreateWorkdayEntityArgs = {
  doc: IWorkdayInput;
};

export type IMutationCreateWorktimeEntityArgs = {
  doc: IWorktimeInput;
};

export type IMutationDeleteAppointmentEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationDeleteAssignmentEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationDeleteChatRelationEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationDeleteChatRoomEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationDeleteCompanyEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationDeleteContactEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationDeleteDocumentEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationDeleteEmailEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationDeleteFileEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationDeleteInvoiceDetailEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationDeleteInvoiceEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationDeleteLocationEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationDeleteLoggerEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationDeleteManyAppointmentEntityArgs = {
  ids: Array<Scalars['String']['input']>;
};

export type IMutationDeleteManyAssignmentEntityArgs = {
  ids: Array<Scalars['String']['input']>;
};

export type IMutationDeleteManyChatRelationEntityArgs = {
  ids: Array<Scalars['String']['input']>;
};

export type IMutationDeleteManyChatRoomEntityArgs = {
  ids: Array<Scalars['String']['input']>;
};

export type IMutationDeleteManyCompanyEntityArgs = {
  ids: Array<Scalars['String']['input']>;
};

export type IMutationDeleteManyContactEntityArgs = {
  ids: Array<Scalars['String']['input']>;
};

export type IMutationDeleteManyDocumentEntityArgs = {
  ids: Array<Scalars['String']['input']>;
};

export type IMutationDeleteManyEmailEntityArgs = {
  ids: Array<Scalars['String']['input']>;
};

export type IMutationDeleteManyFileEntityArgs = {
  ids: Array<Scalars['String']['input']>;
};

export type IMutationDeleteManyInvoiceDetailEntityArgs = {
  ids: Array<Scalars['String']['input']>;
};

export type IMutationDeleteManyInvoiceEntityArgs = {
  ids: Array<Scalars['String']['input']>;
};

export type IMutationDeleteManyLocationEntityArgs = {
  ids: Array<Scalars['String']['input']>;
};

export type IMutationDeleteManyLoggerEntityArgs = {
  ids: Array<Scalars['String']['input']>;
};

export type IMutationDeleteManyMessageEntityArgs = {
  ids: Array<Scalars['String']['input']>;
};

export type IMutationDeleteManyNegotiationEntityArgs = {
  ids: Array<Scalars['String']['input']>;
};

export type IMutationDeleteManyNotaryUploadDocumentEntityArgs = {
  ids: Array<Scalars['String']['input']>;
};

export type IMutationDeleteManyPaymentEntityArgs = {
  ids: Array<Scalars['String']['input']>;
};

export type IMutationDeleteManyPriceEntityArgs = {
  ids: Array<Scalars['String']['input']>;
};

export type IMutationDeleteManyPriceSettingEntityArgs = {
  ids: Array<Scalars['String']['input']>;
};

export type IMutationDeleteManyReturnedDocumentFeedbackEntityArgs = {
  ids: Array<Scalars['String']['input']>;
};

export type IMutationDeleteManyServiceTypeEntityArgs = {
  ids: Array<Scalars['String']['input']>;
};

export type IMutationDeleteManyTransactionEntityArgs = {
  ids: Array<Scalars['String']['input']>;
};

export type IMutationDeleteManyTransactionTypeEntityArgs = {
  ids: Array<Scalars['String']['input']>;
};

export type IMutationDeleteManyUserEntityArgs = {
  ids: Array<Scalars['String']['input']>;
};

export type IMutationDeleteManyUserFavoriteEntityArgs = {
  ids: Array<Scalars['String']['input']>;
};

export type IMutationDeleteManyUserGroupEntityArgs = {
  ids: Array<Scalars['String']['input']>;
};

export type IMutationDeleteManyUserRatingEntityArgs = {
  ids: Array<Scalars['String']['input']>;
};

export type IMutationDeleteManyUserReviewEntityArgs = {
  ids: Array<Scalars['String']['input']>;
};

export type IMutationDeleteManyUserToGroupEntityArgs = {
  ids: Array<Scalars['String']['input']>;
};

export type IMutationDeleteManyUsersLocationsEntityArgs = {
  ids: Array<Scalars['String']['input']>;
};

export type IMutationDeleteManyWorkdayEntityArgs = {
  ids: Array<Scalars['String']['input']>;
};

export type IMutationDeleteManyWorktimeEntityArgs = {
  ids: Array<Scalars['String']['input']>;
};

export type IMutationDeleteMessageEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationDeleteNegotiationEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationDeleteNotaryUploadDocumentEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationDeleteNotificationArgs = {
  id?: InputMaybe<Scalars['String']['input']>;
  receiver: Scalars['String']['input'];
};

export type IMutationDeletePaymentEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationDeletePriceEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationDeletePriceSettingEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationDeleteReturnedDocumentFeedbackEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationDeleteServiceTypeEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationDeleteTransactionEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationDeleteTransactionTypeEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationDeleteUserEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationDeleteUserFavoriteEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationDeleteUserGroupEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationDeleteUserRatingEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationDeleteUserReviewEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationDeleteUserToGroupEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationDeleteUsersLocationsEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationDeleteWorkdayEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationDeleteWorktimeEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationDisassociateSignatoriesFromTransactionArgs = {
  signatoryIds: Array<Scalars['String']['input']>;
  transaction: Scalars['String']['input'];
};

export type IMutationEnableUserEntityArgs = {
  ableScanDoc?: InputMaybe<Scalars['Boolean']['input']>;
  address1?: InputMaybe<Scalars['String']['input']>;
  address2?: InputMaybe<Scalars['String']['input']>;
  backgroundCheckReport?: InputMaybe<Scalars['String']['input']>;
  certifications?: InputMaybe<Scalars['String']['input']>;
  city?: InputMaybe<Scalars['String']['input']>;
  companyRole?: InputMaybe<CompanyRoleType>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  docShippingAddress?: InputMaybe<Scalars['JSONObject']['input']>;
  email?: InputMaybe<Scalars['String']['input']>;
  firstName?: InputMaybe<Scalars['String']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  insurancePolicies?: InputMaybe<Scalars['String']['input']>;
  isVerified?: InputMaybe<Scalars['Boolean']['input']>;
  lastName?: InputMaybe<Scalars['String']['input']>;
  locationIds?: InputMaybe<Array<Scalars['String']['input']>>;
  mainLocation?: InputMaybe<Scalars['String']['input']>;
  mainLocationIds?: InputMaybe<Array<Scalars['String']['input']>>;
  notaryCommissionLicense?: InputMaybe<Scalars['String']['input']>;
  order?: InputMaybe<IUserSortFields>;
  password?: InputMaybe<Scalars['String']['input']>;
  paymentAddress?: InputMaybe<Scalars['JSONObject']['input']>;
  paymentDetail?: InputMaybe<Scalars['String']['input']>;
  role?: InputMaybe<RoleType>;
  shippingAddress?: InputMaybe<Scalars['String']['input']>;
  sortAssignedSignatoryTransaction?: InputMaybe<Scalars['String']['input']>;
  sortAssignedTransaction?: InputMaybe<Scalars['String']['input']>;
  sortDefaultSignatory?: InputMaybe<Scalars['String']['input']>;
  state?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<StatusType>;
  taxInformation?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  userAddress?: InputMaybe<Scalars['JSONObject']['input']>;
  zip?: InputMaybe<Scalars['String']['input']>;
};

export type IMutationFavorsPartnerArgs = {
  doc: IUserFavoriteInput;
};

export type IMutationGenerateShippingLabelArgs = {
  appointmentId: Scalars['String']['input'];
};

export type IMutationJoinChatRoomArgs = {
  roomId: Scalars['String']['input'];
};

export type IMutationLeaveChatRoomArgs = {
  roomId: Scalars['String']['input'];
};

export type IMutationRatePartnerAfterJobArgs = {
  doc: IUserRatingInput;
};

export type IMutationReadMessagesArgs = {
  chatRoom: Scalars['String']['input'];
};

export type IMutationRegisterNotificationDeviceArgs = {
  deviceId: Scalars['String']['input'];
  token: Scalars['String']['input'];
};

export type IMutationRemoveAssignTransactionArgs = {
  assigner: Scalars['String']['input'];
  transaction: Scalars['String']['input'];
};

export type IMutationRequestNotaryArgs = {
  input: ICreateAssignmentInput;
};

export type IMutationRestoreAppointmentEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationRestoreAssignmentEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationRestoreChatRelationEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationRestoreChatRoomEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationRestoreCompanyEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationRestoreContactEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationRestoreDocumentEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationRestoreEmailEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationRestoreFileEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationRestoreInvoiceDetailEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationRestoreInvoiceEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationRestoreLocationEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationRestoreLoggerEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationRestoreMessageEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationRestoreNegotiationEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationRestoreNotaryUploadDocumentEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationRestorePaymentEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationRestorePriceEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationRestorePriceSettingEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationRestoreReturnedDocumentFeedbackEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationRestoreServiceTypeEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationRestoreTransactionEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationRestoreTransactionTypeEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationRestoreUserEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationRestoreUserFavoriteEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationRestoreUserGroupEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationRestoreUserRatingEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationRestoreUserReviewEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationRestoreUserToGroupEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationRestoreUsersLocationsEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationRestoreWorkdayEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationRestoreWorktimeEntityArgs = {
  id: Scalars['String']['input'];
};

export type IMutationSendMessageArgs = {
  chatRoom: Scalars['String']['input'];
  fileList?: InputMaybe<Array<ISignedUrlFileInput>>;
  id?: InputMaybe<Scalars['String']['input']>;
  message: Scalars['String']['input'];
};

export type IMutationSignUpUserEntityArgs = {
  token: Scalars['String']['input'];
  updatedDoc: IUserInput;
};

export type IMutationUnregisterNotificationDeviceArgs = {
  deviceId: Scalars['String']['input'];
};

export type IMutationUpdateAppointmentArgs = {
  input: IUpdateAppointmentInput;
};

export type IMutationUpdateAppointmentEntityArgs = {
  filter: IAppointmentInput;
  updatedDoc: IAppointmentInput;
};

export type IMutationUpdateAssignmentEntityArgs = {
  filter: IAssignmentInput;
  updatedDoc: IAssignmentInput;
};

export type IMutationUpdateChatRelationEntityArgs = {
  filter: IChatRelationInput;
  updatedDoc: IChatRelationInput;
};

export type IMutationUpdateChatRoomEntityArgs = {
  filter: IChatRoomInput;
  updatedDoc: IChatRoomInput;
};

export type IMutationUpdateCompanyEntityArgs = {
  filter: ICompanyInput;
  updatedDoc: ICompanyInput;
};

export type IMutationUpdateContactEntityArgs = {
  filter: IContactInput;
  updatedDoc: IContactInput;
};

export type IMutationUpdateDocumentEntityArgs = {
  filter: IDocumentInput;
  updatedDoc: IDocumentInput;
};

export type IMutationUpdateEmailEntityArgs = {
  filter: IEmailInput;
  updatedDoc: IEmailInput;
};

export type IMutationUpdateFileEntityArgs = {
  filter: IFileInput;
  updatedDoc: IFileInput;
};

export type IMutationUpdateInvoiceDetailEntityArgs = {
  filter: IInvoiceDetailInput;
  updatedDoc: IInvoiceDetailInput;
};

export type IMutationUpdateInvoiceEntityArgs = {
  filter: IInvoiceInput;
  updatedDoc: IInvoiceInput;
};

export type IMutationUpdateLocationEntityArgs = {
  filter: ILocationInput;
  updatedDoc: ILocationInput;
};

export type IMutationUpdateLoggerEntityArgs = {
  filter: ILoggerInput;
  updatedDoc: ILoggerInput;
};

export type IMutationUpdateManyAppointmentEntityArgs = {
  filter: Array<IAppointmentInput>;
  updatedDoc: Array<IAppointmentInput>;
};

export type IMutationUpdateManyAssignmentEntityArgs = {
  filter: Array<IAssignmentInput>;
  updatedDoc: Array<IAssignmentInput>;
};

export type IMutationUpdateManyChatRelationEntityArgs = {
  filter: Array<IChatRelationInput>;
  updatedDoc: Array<IChatRelationInput>;
};

export type IMutationUpdateManyChatRoomEntityArgs = {
  filter: Array<IChatRoomInput>;
  updatedDoc: Array<IChatRoomInput>;
};

export type IMutationUpdateManyCompanyEntityArgs = {
  filter: Array<ICompanyInput>;
  updatedDoc: Array<ICompanyInput>;
};

export type IMutationUpdateManyContactEntityArgs = {
  filter: Array<IContactInput>;
  updatedDoc: Array<IContactInput>;
};

export type IMutationUpdateManyDocumentEntityArgs = {
  filter: Array<IDocumentInput>;
  updatedDoc: Array<IDocumentInput>;
};

export type IMutationUpdateManyEmailEntityArgs = {
  filter: Array<IEmailInput>;
  updatedDoc: Array<IEmailInput>;
};

export type IMutationUpdateManyFileEntityArgs = {
  filter: Array<IFileInput>;
  updatedDoc: Array<IFileInput>;
};

export type IMutationUpdateManyInvoiceDetailEntityArgs = {
  filter: Array<IInvoiceDetailInput>;
  updatedDoc: Array<IInvoiceDetailInput>;
};

export type IMutationUpdateManyInvoiceEntityArgs = {
  filter: Array<IInvoiceInput>;
  updatedDoc: Array<IInvoiceInput>;
};

export type IMutationUpdateManyLocationEntityArgs = {
  filter: Array<ILocationInput>;
  updatedDoc: Array<ILocationInput>;
};

export type IMutationUpdateManyLoggerEntityArgs = {
  filter: Array<ILoggerInput>;
  updatedDoc: Array<ILoggerInput>;
};

export type IMutationUpdateManyMessageEntityArgs = {
  filter: Array<IMessageInput>;
  updatedDoc: Array<IMessageInput>;
};

export type IMutationUpdateManyNegotiationEntityArgs = {
  filter: Array<INegotiationInput>;
  updatedDoc: Array<INegotiationInput>;
};

export type IMutationUpdateManyNotaryUploadDocumentEntityArgs = {
  filter: Array<INotaryUploadDocumentInput>;
  updatedDoc: Array<INotaryUploadDocumentInput>;
};

export type IMutationUpdateManyPaymentEntityArgs = {
  filter: Array<IPaymentInput>;
  updatedDoc: Array<IPaymentInput>;
};

export type IMutationUpdateManyPriceEntityArgs = {
  filter: Array<IPriceInput>;
  updatedDoc: Array<IPriceInput>;
};

export type IMutationUpdateManyPriceSettingEntityArgs = {
  filter: Array<IPriceSettingInput>;
  updatedDoc: Array<IPriceSettingInput>;
};

export type IMutationUpdateManyReturnedDocumentFeedbackEntityArgs = {
  filter: Array<IReturnedDocumentFeedbackInput>;
  updatedDoc: Array<IReturnedDocumentFeedbackInput>;
};

export type IMutationUpdateManyServiceTypeEntityArgs = {
  filter: Array<IServiceTypeInput>;
  updatedDoc: Array<IServiceTypeInput>;
};

export type IMutationUpdateManyTransactionEntityArgs = {
  filter: Array<ITransactionInput>;
  updatedDoc: Array<ITransactionInput>;
};

export type IMutationUpdateManyTransactionTypeEntityArgs = {
  filter: Array<ITransactionTypeInput>;
  updatedDoc: Array<ITransactionTypeInput>;
};

export type IMutationUpdateManyUserEntityArgs = {
  filter: Array<IUserInput>;
  updatedDoc: Array<IUserInput>;
};

export type IMutationUpdateManyUserFavoriteEntityArgs = {
  filter: Array<IUserFavoriteInput>;
  updatedDoc: Array<IUserFavoriteInput>;
};

export type IMutationUpdateManyUserGroupEntityArgs = {
  filter: Array<IUserGroupInput>;
  updatedDoc: Array<IUserGroupInput>;
};

export type IMutationUpdateManyUserRatingEntityArgs = {
  filter: Array<IUserRatingInput>;
  updatedDoc: Array<IUserRatingInput>;
};

export type IMutationUpdateManyUserReviewEntityArgs = {
  filter: Array<IUserReviewInput>;
  updatedDoc: Array<IUserReviewInput>;
};

export type IMutationUpdateManyUserToGroupEntityArgs = {
  filter: Array<IUserToGroupInput>;
  updatedDoc: Array<IUserToGroupInput>;
};

export type IMutationUpdateManyUsersLocationsEntityArgs = {
  filter: Array<IUsersLocationsInput>;
  updatedDoc: Array<IUsersLocationsInput>;
};

export type IMutationUpdateManyWorkdayEntityArgs = {
  filter: Array<IWorkdayInput>;
  updatedDoc: Array<IWorkdayInput>;
};

export type IMutationUpdateManyWorktimeEntityArgs = {
  filter: Array<IWorktimeInput>;
  updatedDoc: Array<IWorktimeInput>;
};

export type IMutationUpdateMeArgs = {
  data: IUpdateMeInput;
};

export type IMutationUpdateMessageEntityArgs = {
  filter: IMessageInput;
  updatedDoc: IMessageInput;
};

export type IMutationUpdateNegotiationEntityArgs = {
  doc: INegotiationInput;
  filter: INegotiationInput;
};

export type IMutationUpdateNotaryUploadDocumentEntityArgs = {
  filter: INotaryUploadDocumentInput;
  updatedDoc: INotaryUploadDocumentInput;
};

export type IMutationUpdateNotificationArgs = {
  id?: InputMaybe<Scalars['String']['input']>;
  receiver: Scalars['String']['input'];
  status: Scalars['String']['input'];
};

export type IMutationUpdatePaymentEntityArgs = {
  filter: IPaymentInput;
  updatedDoc: IPaymentInput;
};

export type IMutationUpdatePriceEntityArgs = {
  filter: IPriceInput;
  updatedDoc: IPriceInput;
};

export type IMutationUpdatePriceSettingEntityArgs = {
  filter: IPriceSettingInput;
  updatedDoc: IPriceSettingInput;
};

export type IMutationUpdateReturnedDocumentFeedbackEntityArgs = {
  filter: IReturnedDocumentFeedbackInput;
  updatedDoc: IReturnedDocumentFeedbackInput;
};

export type IMutationUpdateServiceTypeEntityArgs = {
  filter: IServiceTypeInput;
  updatedDoc: IServiceTypeInput;
};

export type IMutationUpdateTransactionEntityArgs = {
  filter: ITransactionInput;
  updatedDoc: ITransactionInput;
};

export type IMutationUpdateTransactionTypeEntityArgs = {
  filter: ITransactionTypeInput;
  updatedDoc: ITransactionTypeInput;
};

export type IMutationUpdateUserEntityArgs = {
  filter: IUserInput;
  updatedDoc: IUserInput;
};

export type IMutationUpdateUserFavoriteEntityArgs = {
  filter: IUserFavoriteInput;
  updatedDoc: IUserFavoriteInput;
};

export type IMutationUpdateUserGroupEntityArgs = {
  filter: IUserGroupInput;
  updatedDoc: IUserGroupInput;
};

export type IMutationUpdateUserRatingEntityArgs = {
  filter: IUserRatingInput;
  updatedDoc: IUserRatingInput;
};

export type IMutationUpdateUserReviewEntityArgs = {
  filter: IUserReviewInput;
  updatedDoc: IUserReviewInput;
};

export type IMutationUpdateUserToGroupEntityArgs = {
  filter: IUserToGroupInput;
  updatedDoc: IUserToGroupInput;
};

export type IMutationUpdateUsersLocationsEntityArgs = {
  filter: IUsersLocationsInput;
  updatedDoc: IUsersLocationsInput;
};

export type IMutationUpdateWorkdayEntityArgs = {
  filter: IWorkdayInput;
  updatedDoc: IWorkdayInput;
};

export type IMutationUpdateWorktimeEntityArgs = {
  filter: IWorktimeInput;
  updatedDoc: IWorktimeInput;
};

export type IMutationUserJoinGroupArgs = {
  group: Scalars['String']['input'];
  user: Scalars['String']['input'];
};

export type IMutationUserLeaveGroupArgs = {
  group: Scalars['String']['input'];
  user: Scalars['String']['input'];
};

export type IMutationValidateShippingAccountNumberArgs = {
  accountNo: Scalars['String']['input'];
};

export type INegotiation = {
  assignment?: Maybe<IAssignment>;
  createdAt: Scalars['DateTime']['output'];
  deletedAt?: Maybe<Scalars['DateTime']['output']>;
  desiredPrice?: Maybe<Scalars['Float']['output']>;
  id: Scalars['String']['output'];
  message?: Maybe<Scalars['String']['output']>;
  status?: Maybe<NegotiationStatus>;
  updatedAt?: Maybe<Scalars['DateTime']['output']>;
  user?: Maybe<IUser>;
};

export type INegotiationEntityPageDto = {
  data: Array<INegotiation>;
  meta: IPageMetaDto;
};

export type INegotiationEntityWithCount = {
  count: Scalars['Int']['output'];
  data: Array<INegotiation>;
};

export type INegotiationInput = {
  assignment: Scalars['String']['input'];
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  desiredPrice?: InputMaybe<Scalars['Float']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  message?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<NegotiationStatus>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type INegotiationSortFields = {
  createdAt?: InputMaybe<OrderConstant>;
  id?: InputMaybe<OrderConstant>;
  updatedAt?: InputMaybe<OrderConstant>;
};

export enum NegotiationStatus {
  ACCEPTED = 'ACCEPTED',
  PENDING = 'PENDING',
  REJECTED = 'REJECTED',
}

export type INotaryUploadDocument = {
  allVersion?: Maybe<Array<Scalars['Float']['output']>>;
  appointment?: Maybe<IAppointment>;
  createdAt: Scalars['DateTime']['output'];
  deletedAt?: Maybe<Scalars['DateTime']['output']>;
  details?: Maybe<Scalars['JSON']['output']>;
  feedback?: Maybe<IReturnedDocumentFeedback>;
  file?: Maybe<IFile>;
  id: Scalars['String']['output'];
  status?: Maybe<Scalars['String']['output']>;
  statusUpdatedAt?: Maybe<Scalars['DateTime']['output']>;
  updatedAt?: Maybe<Scalars['DateTime']['output']>;
};

export type INotaryUploadDocumentEntityPageDto = {
  data: Array<INotaryUploadDocument>;
  meta: IPageMetaDto;
};

export type INotaryUploadDocumentEntityWithCount = {
  count: Scalars['Int']['output'];
  data: Array<INotaryUploadDocument>;
};

export type INotaryUploadDocumentInput = {
  appointment?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  details?: InputMaybe<Scalars['String']['input']>;
  file?: InputMaybe<IFileInput>;
  id?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  user?: InputMaybe<Scalars['String']['input']>;
};

export type INotification = {
  createdAt: Scalars['String']['output'];
  data?: Maybe<Scalars['JSON']['output']>;
  deletedAt?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  id: Scalars['String']['output'];
  link?: Maybe<Scalars['String']['output']>;
  receiver?: Maybe<Scalars['String']['output']>;
  scope: NotificationScope;
  sender?: Maybe<Scalars['String']['output']>;
  status: NotificationStatus;
  subType?: Maybe<NotificationSubType>;
  title: Scalars['String']['output'];
  type: NotificationType;
  updatedAt?: Maybe<Scalars['String']['output']>;
};

export type INotificationInput = {
  createdAt: Scalars['String']['input'];
  data?: InputMaybe<Scalars['JSON']['input']>;
  deletedAt?: InputMaybe<Scalars['String']['input']>;
  description?: InputMaybe<Scalars['String']['input']>;
  id: Scalars['String']['input'];
  link?: InputMaybe<Scalars['String']['input']>;
  receiver?: InputMaybe<Scalars['String']['input']>;
  scope?: NotificationScope;
  sender?: InputMaybe<Scalars['String']['input']>;
  status?: NotificationStatus;
  subType?: InputMaybe<NotificationSubType>;
  title: Scalars['String']['input'];
  type?: NotificationType;
  updatedAt?: InputMaybe<Scalars['String']['input']>;
};

export enum NotificationScope {
  BROAD_CAST = 'BROAD_CAST',
  GROUP = 'GROUP',
  USER = 'USER',
}

export enum NotificationStatus {
  READ = 'READ',
  UNREAD = 'UNREAD',
}

export enum NotificationSubType {
  APPOINTMENT_APPROVED = 'APPOINTMENT_APPROVED',
  APPOINTMENT_ASSIGNED = 'APPOINTMENT_ASSIGNED',
  APPOINTMENT_CANCELLED = 'APPOINTMENT_CANCELLED',
  APPOINTMENT_REJECTED = 'APPOINTMENT_REJECTED',
  INVOICE_CREATED = 'INVOICE_CREATED',
  PAYMENT_CREATED = 'PAYMENT_CREATED',
  TRANSACTION_CANCELLED = 'TRANSACTION_CANCELLED',
  TRANSACTION_PAID = 'TRANSACTION_PAID',
}

export enum NotificationType {
  DIRECT_MESSAGE = 'DIRECT_MESSAGE',
  REQUIRE_ACTION = 'REQUIRE_ACTION',
}

export enum NumberType {
  CELL = 'CELL',
  FAX = 'FAX',
  PHONE = 'PHONE',
}

export type IOkResponse = {
  ok: Scalars['Boolean']['output'];
};

export enum OrderConstant {
  ASC = 'ASC',
  DESC = 'DESC',
}

export type IPageMetaDto = {
  hasNextPage: Scalars['Boolean']['output'];
  hasPreviousPage: Scalars['Boolean']['output'];
  itemCount: Scalars['Float']['output'];
  page: Scalars['Float']['output'];
  pageCount: Scalars['Float']['output'];
  take: Scalars['Float']['output'];
};

export type IPageOptionsDto = {
  page?: InputMaybe<Scalars['Float']['input']>;
  take?: InputMaybe<Scalars['Float']['input']>;
};

export type IPaginateAppointment = {
  data: Array<IAppointment>;
  meta: IPageMetaDto;
};

export type IPaginateMessage = {
  data: Array<IMessage>;
  meta: IPageMetaDto;
};

export type IPaginateNegotiation = {
  data: Array<INegotiation>;
  meta: IPageMetaDto;
};

export type IPaginateTransaction = {
  data: Array<ITransaction>;
  meta: IPageMetaDto;
};

export type IPaginateUser = {
  data: Array<IUser>;
  meta: IPageMetaDto;
};

export type IPayment = {
  amount: Scalars['Float']['output'];
  createdAt: Scalars['DateTime']['output'];
  deletedAt?: Maybe<Scalars['DateTime']['output']>;
  id: Scalars['String']['output'];
  invoice?: Maybe<IInvoice>;
  method: PaymentMethod;
  reference?: Maybe<Scalars['String']['output']>;
  transaction?: Maybe<ITransaction>;
  updatedAt?: Maybe<Scalars['DateTime']['output']>;
};

export type IPaymentEntityPageDto = {
  data: Array<IPayment>;
  meta: IPageMetaDto;
};

export type IPaymentEntityWithCount = {
  count: Scalars['Int']['output'];
  data: Array<IPayment>;
};

export type IPaymentInput = {
  amount?: InputMaybe<Scalars['Float']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  invoice?: InputMaybe<Scalars['String']['input']>;
  method?: InputMaybe<PaymentMethod>;
  reference?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export enum PaymentMethod {
  ACH = 'ACH',
  CASH = 'CASH',
  CHECK = 'CHECK',
  CREDIT_CARD = 'CREDIT_CARD',
}

export type IPaymentSortFields = {
  amount?: InputMaybe<OrderConstant>;
  createdAt?: InputMaybe<OrderConstant>;
  id?: InputMaybe<OrderConstant>;
  method?: InputMaybe<OrderConstant>;
  reference?: InputMaybe<OrderConstant>;
  updatedAt?: InputMaybe<OrderConstant>;
};

export type IPrice = {
  createdAt: Scalars['DateTime']['output'];
  deletedAt?: Maybe<Scalars['DateTime']['output']>;
  id: Scalars['String']['output'];
  notaryFeePercentage?: Maybe<Scalars['Float']['output']>;
  notaryInPersonOffer?: Maybe<Scalars['Float']['output']>;
  notaryRONOffer?: Maybe<Scalars['Float']['output']>;
  systemInPersonFee?: Maybe<Scalars['Float']['output']>;
  systemRONFee?: Maybe<Scalars['Float']['output']>;
  updatedAt?: Maybe<Scalars['DateTime']['output']>;
};

export type IPriceEntityPageDto = {
  data: Array<IPrice>;
  meta: IPageMetaDto;
};

export type IPriceEntityWithCount = {
  count: Scalars['Int']['output'];
  data: Array<IPrice>;
};

export type IPriceInput = {
  appointment?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  notaryFeePercentage?: InputMaybe<Scalars['Float']['input']>;
  notaryInPersonOffer?: InputMaybe<Scalars['Float']['input']>;
  notaryRONOffer?: InputMaybe<Scalars['Float']['input']>;
  systemInPersonFee?: InputMaybe<Scalars['Float']['input']>;
  systemRONFee?: InputMaybe<Scalars['Float']['input']>;
  transaction?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IPriceSetting = {
  clientInPersonFee?: Maybe<Scalars['Float']['output']>;
  clientRONFee?: Maybe<Scalars['Float']['output']>;
  company?: Maybe<ICompany>;
  createdAt: Scalars['DateTime']['output'];
  deletedAt?: Maybe<Scalars['DateTime']['output']>;
  id: Scalars['String']['output'];
  notary?: Maybe<IUser>;
  notaryFeePercentage?: Maybe<Scalars['Float']['output']>;
  notaryGetInPerson?: Maybe<Scalars['Float']['output']>;
  notaryGetRON?: Maybe<Scalars['Float']['output']>;
  priceInPerson?: Maybe<Scalars['Float']['output']>;
  priceRON?: Maybe<Scalars['Float']['output']>;
  updatedAt?: Maybe<Scalars['DateTime']['output']>;
};

export type IPriceSettingEntityPageDto = {
  data: Array<IPriceSetting>;
  meta: IPageMetaDto;
};

export type IPriceSettingEntityWithCount = {
  count: Scalars['Int']['output'];
  data: Array<IPriceSetting>;
};

export type IPriceSettingInput = {
  clientInPersonFee?: InputMaybe<Scalars['Float']['input']>;
  clientRONFee?: InputMaybe<Scalars['Float']['input']>;
  company?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  notary?: InputMaybe<Scalars['String']['input']>;
  notaryFeePercentage?: InputMaybe<Scalars['Float']['input']>;
  notaryGetInPerson?: InputMaybe<Scalars['Float']['input']>;
  notaryGetRON?: InputMaybe<Scalars['Float']['input']>;
  priceInPerson?: InputMaybe<Scalars['Float']['input']>;
  priceRON?: InputMaybe<Scalars['Float']['input']>;
  transactionType?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQuery = {
  countAppointment: Scalars['String']['output'];
  findActivityUserEntity: IPaginateUser;
  findAndCountAppointmentEntity: IAppointmentEntityWithCount;
  findAndCountAssignmentEntity: IAssignmentEntityWithCount;
  findAndCountChatRelationEntity: IChatRelationEntityWithCount;
  findAndCountChatRoomEntity: IChatRoomEntityWithCount;
  findAndCountCompanyEntity: ICompanyEntityWithCount;
  findAndCountContactEntity: IContactEntityWithCount;
  findAndCountDocumentEntity: IDocumentEntityWithCount;
  findAndCountEmailEntity: IEmailEntityWithCount;
  findAndCountFileEntity: IFileEntityWithCount;
  findAndCountInvoiceDetailEntity: IInvoiceDetailEntityWithCount;
  findAndCountInvoiceEntity: IInvoiceEntityWithCount;
  findAndCountLocationEntity: ILocationEntityWithCount;
  findAndCountLoggerEntity: ILoggerEntityWithCount;
  findAndCountMessageEntity: IMessageEntityWithCount;
  findAndCountNegotiationEntity: INegotiationEntityWithCount;
  findAndCountNotaryUploadDocumentEntity: INotaryUploadDocumentEntityWithCount;
  findAndCountPaymentEntity: IPaymentEntityWithCount;
  findAndCountPriceEntity: IPriceEntityWithCount;
  findAndCountPriceSettingEntity: IPriceSettingEntityWithCount;
  findAndCountReturnedDocumentFeedbackEntity: IReturnedDocumentFeedbackEntityWithCount;
  findAndCountServiceTypeEntity: IServiceTypeEntityWithCount;
  findAndCountTransactionEntity: ITransactionEntityWithCount;
  findAndCountTransactionTypeEntity: ITransactionTypeEntityWithCount;
  findAndCountUserEntity: IUserEntityWithCount;
  findAndCountUserFavoriteEntity: IUserFavoriteEntityWithCount;
  findAndCountUserGroupEntity: IUserGroupEntityWithCount;
  findAndCountUserRatingEntity: IUserRatingEntityWithCount;
  findAndCountUserReviewEntity: IUserReviewEntityWithCount;
  findAndCountUserToGroupEntity: IUserToGroupEntityWithCount;
  findAndCountUsersLocationsEntity: IUsersLocationsEntityWithCount;
  findAndCountWorkdayEntity: IWorkdayEntityWithCount;
  findAndCountWorktimeEntity: IWorktimeEntityWithCount;
  findAppointmentEntity: IPaginateAppointment;
  /** @deprecated Use findAppointmentEntity instead */
  findAppointmentEntityWithDistance: IPaginateAppointment;
  findAssignmentEntity: IAssignmentEntityPageDto;
  findByIdAppointmentEntity: IAppointment;
  findByIdAssignmentEntity: IAssignment;
  findByIdChatRelationEntity: IChatRelation;
  findByIdChatRoomEntity: IChatRoom;
  findByIdCompanyEntity: ICompany;
  findByIdContactEntity: IContact;
  findByIdDocumentEntity: IDocument;
  findByIdEmailEntity: IEmail;
  findByIdFileEntity: IFile;
  findByIdInvoiceDetailEntity: IInvoiceDetail;
  findByIdInvoiceEntity: IInvoice;
  findByIdLocationEntity: ILocation;
  findByIdLoggerEntity: ILogger;
  findByIdMessageEntity: IMessage;
  findByIdNegotiationEntity: INegotiation;
  findByIdNotaryUploadDocumentEntity: INotaryUploadDocument;
  findByIdPaymentEntity: IPayment;
  findByIdPriceEntity: IPrice;
  findByIdPriceSettingEntity: IPriceSetting;
  findByIdReturnedDocumentFeedbackEntity: IReturnedDocumentFeedback;
  findByIdServiceTypeEntity: IServiceType;
  findByIdTransactionEntity: ITransaction;
  findByIdTransactionTypeEntity: ITransactionType;
  findByIdUserEntity: IUser;
  findByIdUserFavoriteEntity: IUserFavorite;
  findByIdUserGroupEntity: IUserGroup;
  findByIdUserRatingEntity: IUserRating;
  findByIdUserReviewEntity: IUserReview;
  findByIdUserToGroupEntity: IUserToGroup;
  findByIdUsersLocationsEntity: IUsersLocations;
  findByIdWorkdayEntity: IWorkday;
  findByIdWorktimeEntity: IWorktime;
  findChatRelationEntity: IChatRelationEntityPageDto;
  findChatRoomEntity: IChatRoomEntityPageDto;
  findCompanyEntity: ICompanyEntityPageDto;
  findContactEntity: IContactEntityPageDto;
  findDocumentEntity: IDocumentEntityPageDto;
  findEmailEntity: IEmailEntityPageDto;
  findFavoriteUsers: Array<IUserFavorite>;
  findFileEntity: IFileEntityPageDto;
  findInvoiceCompanyEntity: ICompanyPagination;
  findInvoiceDetailEntity: IInvoiceDetailEntityPageDto;
  findInvoiceEntity: IInvoiceEntityPageDto;
  findInvoiceUserEntity: IPaginateUser;
  findLocationEntity: ILocationEntityPageDto;
  findLoggerEntity: ILoggerEntityPageDto;
  findMessageEntity: IMessageEntityPageDto;
  findNegotiationEntity: INegotiationEntityPageDto;
  findNegotiationsInNotaryAssignment: IPaginateNegotiation;
  findNotaryEntity: IPaginateUser;
  findNotaryUploadDocumentEntity: INotaryUploadDocumentEntityPageDto;
  findOneAppointmentEntity: IAppointment;
  findOneAssignmentEntity: IAssignment;
  findOneChatRelationEntity: IChatRelation;
  findOneChatRoomEntity: IChatRoom;
  findOneCompanyEntity: ICompany;
  findOneContactEntity: IContact;
  findOneDocumentEntity: IDocument;
  findOneEmailEntity: IEmail;
  findOneFileEntity: IFile;
  findOneInvoiceDetailEntity: IInvoiceDetail;
  findOneInvoiceEntity: IInvoice;
  findOneLocationEntity: ILocation;
  findOneLoggerEntity: ILogger;
  findOneMessageEntity: IMessage;
  findOneNegotiationEntity: INegotiation;
  findOneNotaryUploadDocumentEntity: INotaryUploadDocument;
  findOnePaymentEntity: IPayment;
  findOnePriceEntity: IPrice;
  findOnePriceSettingEntity: IPriceSetting;
  findOneReturnedDocument?: Maybe<INotaryUploadDocument>;
  findOneReturnedDocumentFeedbackEntity: IReturnedDocumentFeedback;
  findOneServiceTypeEntity: IServiceType;
  findOneSignatory?: Maybe<IUser>;
  findOneTransactionEntity: ITransaction;
  findOneTransactionTypeEntity: ITransactionType;
  findOneUserEntity: IUser;
  findOneUserFavoriteEntity: IUserFavorite;
  findOneUserGroupEntity: IUserGroup;
  findOneUserRatingEntity: IUserRating;
  findOneUserReviewEntity: IUserReview;
  findOneUserToGroupEntity: IUserToGroup;
  findOneUsersLocationsEntity: IUsersLocations;
  findOneWorkdayEntity: IWorkday;
  findOneWorktimeEntity: IWorktime;
  findPaymentEntity: IPaymentEntityPageDto;
  findPriceEntity: IPriceEntityPageDto;
  findPriceSettingEntity: IPriceSettingEntityPageDto;
  findRequiredScanDocumentAssignmentEntity: Array<IAssignment>;
  findReturnedDocumentFeedbackEntity: IReturnedDocumentFeedbackEntityPageDto;
  findServiceTransactionTypeCompanyEntity: ICompanyPagination;
  findServiceTransactionTypeUserEntity: IPaginateUser;
  findServiceTypeByClientCompany: IServiceTypePagination;
  findServiceTypeEntity: IServiceTypeEntityPageDto;
  findSignatoryUserEntity: IPaginateUser;
  findTransactionEntity: ITransactionEntityPageDto;
  findTransactionTypeEntity: ITransactionTypeEntityPageDto;
  findUserEntity: IUserEntityPageDto;
  findUserEntityWithRole: IPaginateUser;
  findUserFavoriteEntity: IUserFavoriteEntityPageDto;
  findUserGroupEntity: IUserGroupEntityPageDto;
  findUserRatingEntity: IUserRatingEntityPageDto;
  findUserReviewEntity: IUserReviewEntityPageDto;
  findUserToGroupEntity: IUserToGroupEntityPageDto;
  findUsersLocationsEntity: IUsersLocationsEntityPageDto;
  findWorkdayEntity: IWorkdayEntityPageDto;
  findWorktimeEntity: IWorktimeEntityPageDto;
  getChatRoomConversations: IChatRoomPagination;
  getManySignedUrls: Array<ISignedUrlFile>;
  getMessages: IPaginateMessage;
  getNotifications: Array<INotification>;
  getOneTransaction: ITransaction;
  getSignedUrl: ISignedUrlFile;
  getSummaryPrice: ISummaryPrice;
  getTransactions: IPaginateTransaction;
  getUnreadMessagesCount: Array<IUnreadCountDto>;
  getUserRatingByRatedUserId: IUserRatingWithAverage;
};

export type IQueryFindActivityUserEntityArgs = {
  ableScanDoc?: InputMaybe<Scalars['Boolean']['input']>;
  address1?: InputMaybe<Scalars['String']['input']>;
  address2?: InputMaybe<Scalars['String']['input']>;
  backgroundCheckReport?: InputMaybe<Scalars['String']['input']>;
  certifications?: InputMaybe<Scalars['String']['input']>;
  city?: InputMaybe<Scalars['String']['input']>;
  companyRole?: InputMaybe<CompanyRoleType>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  docShippingAddress?: InputMaybe<Scalars['JSONObject']['input']>;
  email?: InputMaybe<Scalars['String']['input']>;
  firstName?: InputMaybe<Scalars['String']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  insurancePolicies?: InputMaybe<Scalars['String']['input']>;
  isVerified?: InputMaybe<Scalars['Boolean']['input']>;
  lastName?: InputMaybe<Scalars['String']['input']>;
  locationIds?: InputMaybe<Array<Scalars['String']['input']>>;
  mainLocation?: InputMaybe<Scalars['String']['input']>;
  mainLocationIds?: InputMaybe<Array<Scalars['String']['input']>>;
  notaryCommissionLicense?: InputMaybe<Scalars['String']['input']>;
  order?: InputMaybe<IUserSortFields>;
  pagination?: InputMaybe<IPageOptionsDto>;
  password?: InputMaybe<Scalars['String']['input']>;
  paymentAddress?: InputMaybe<Scalars['JSONObject']['input']>;
  paymentDetail?: InputMaybe<Scalars['String']['input']>;
  query?: InputMaybe<Scalars['String']['input']>;
  role?: InputMaybe<RoleType>;
  shippingAddress?: InputMaybe<Scalars['String']['input']>;
  sortAssignedSignatoryTransaction?: InputMaybe<Scalars['String']['input']>;
  sortAssignedTransaction?: InputMaybe<Scalars['String']['input']>;
  sortDefaultSignatory?: InputMaybe<Scalars['String']['input']>;
  state?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<StatusType>;
  taxInformation?: InputMaybe<Scalars['String']['input']>;
  transactionId: Scalars['String']['input'];
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  userAddress?: InputMaybe<Scalars['JSONObject']['input']>;
  zip?: InputMaybe<Scalars['String']['input']>;
};

export type IQueryFindAndCountAppointmentEntityArgs = {
  assignmentStatus?: InputMaybe<Scalars['String']['input']>;
  autoGenShippingLabel?: InputMaybe<Scalars['Boolean']['input']>;
  clientInPersonFee?: InputMaybe<Scalars['Float']['input']>;
  clientRONFee?: InputMaybe<Scalars['Float']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  documentStatus?: InputMaybe<Scalars['String']['input']>;
  duration?: InputMaybe<Scalars['Float']['input']>;
  fromDate?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  locationIds?: InputMaybe<Array<Scalars['String']['input']>>;
  notary?: InputMaybe<Scalars['String']['input']>;
  notaryGetInPerson?: InputMaybe<Scalars['Float']['input']>;
  notaryGetRON?: InputMaybe<Scalars['Float']['input']>;
  onlyMine?: InputMaybe<Scalars['Boolean']['input']>;
  order?: InputMaybe<IAppointmentSortFields>;
  priorityId?: InputMaybe<Scalars['String']['input']>;
  query?: InputMaybe<Scalars['String']['input']>;
  state?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<Scalars['String']['input']>;
  toDate?: InputMaybe<Scalars['DateTime']['input']>;
  transaction?: InputMaybe<Scalars['String']['input']>;
  type?: InputMaybe<ScheduledNotaryType>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  withDistance?: InputMaybe<Scalars['Boolean']['input']>;
};

export type IQueryFindAndCountAssignmentEntityArgs = {
  appointment?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  notary?: InputMaybe<Scalars['String']['input']>;
  query?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<AssignmentStatus>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindAndCountChatRelationEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  query?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindAndCountChatRoomEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  query?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindAndCountCompanyEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  order?: InputMaybe<ICompanySortFields>;
  query?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindAndCountContactEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  number?: InputMaybe<Scalars['String']['input']>;
  numberType?: InputMaybe<NumberType>;
  priority?: InputMaybe<Scalars['Int']['input']>;
  query?: InputMaybe<Scalars['String']['input']>;
  type?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindAndCountDocumentEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  details?: InputMaybe<Scalars['JSONObject']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  query?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<DocumentStatus>;
  subType?: InputMaybe<DocumentSubType>;
  type?: InputMaybe<DocumentType>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindAndCountEmailEntityArgs = {
  address?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  priority?: InputMaybe<Scalars['Int']['input']>;
  query?: InputMaybe<Scalars['String']['input']>;
  type?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindAndCountFileEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  document?: InputMaybe<Scalars['String']['input']>;
  extension?: InputMaybe<Scalars['String']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  path?: InputMaybe<Scalars['String']['input']>;
  pipeFrom?: InputMaybe<Scalars['String']['input']>;
  query?: InputMaybe<Scalars['String']['input']>;
  type?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  user?: InputMaybe<Scalars['String']['input']>;
};

export type IQueryFindAndCountInvoiceDetailEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  query?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindAndCountInvoiceEntityArgs = {
  company?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  hasBalance?: InputMaybe<Scalars['Boolean']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  invoiceId?: InputMaybe<Scalars['String']['input']>;
  notary?: InputMaybe<Scalars['String']['input']>;
  order?: InputMaybe<IInvoiceSortFields>;
  query?: InputMaybe<Scalars['String']['input']>;
  target?: InputMaybe<Scalars['String']['input']>;
  transaction?: InputMaybe<Scalars['String']['input']>;
  type?: InputMaybe<InvoiceType>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindAndCountLocationEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  number?: InputMaybe<Scalars['String']['input']>;
  query?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindAndCountLoggerEntityArgs = {
  activityType?: InputMaybe<ActivityLogEnum>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  order?: InputMaybe<ILoggerSortFields>;
  query?: InputMaybe<Scalars['String']['input']>;
  transaction?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  user?: InputMaybe<Scalars['String']['input']>;
};

export type IQueryFindAndCountMessageEntityArgs = {
  appointment?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  from?: InputMaybe<Scalars['String']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  message?: InputMaybe<Scalars['String']['input']>;
  query?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<MessageStatusEnum>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindAndCountNegotiationEntityArgs = {
  assignment?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  desiredPrice?: InputMaybe<Scalars['Float']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  message?: InputMaybe<Scalars['String']['input']>;
  order?: InputMaybe<INegotiationSortFields>;
  query?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<NegotiationStatus>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  user?: InputMaybe<Scalars['String']['input']>;
};

export type IQueryFindAndCountNotaryUploadDocumentEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  details?: InputMaybe<Scalars['String']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  query?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindAndCountPaymentEntityArgs = {
  amount?: InputMaybe<Scalars['Float']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  method?: InputMaybe<PaymentMethod>;
  order?: InputMaybe<IPaymentSortFields>;
  query?: InputMaybe<Scalars['String']['input']>;
  reference?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindAndCountPriceEntityArgs = {
  appointment?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  query?: InputMaybe<Scalars['String']['input']>;
  transaction?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindAndCountPriceSettingEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  query?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindAndCountReturnedDocumentFeedbackEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  notaryUploadDocument?: InputMaybe<Scalars['String']['input']>;
  query?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  user?: InputMaybe<Scalars['String']['input']>;
};

export type IQueryFindAndCountServiceTypeEntityArgs = {
  company?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  description?: InputMaybe<Scalars['String']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  order?: InputMaybe<IServiceTypeSortFields>;
  query?: InputMaybe<Scalars['String']['input']>;
  transactionType?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindAndCountTransactionEntityArgs = {
  assignerIds?: InputMaybe<Array<Scalars['String']['input']>>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  isPaid?: InputMaybe<Scalars['Boolean']['input']>;
  locationIds?: InputMaybe<Array<Scalars['String']['input']>>;
  onlyMine?: InputMaybe<Scalars['Boolean']['input']>;
  order?: InputMaybe<ITransactionSortFields>;
  query?: InputMaybe<Scalars['String']['input']>;
  reference?: InputMaybe<Scalars['String']['input']>;
  requiredScanDoc?: InputMaybe<Scalars['Boolean']['input']>;
  status?: InputMaybe<TransactionStatusEnum>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  withoutNotary?: InputMaybe<Scalars['Boolean']['input']>;
};

export type IQueryFindAndCountTransactionTypeEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  description?: InputMaybe<Scalars['String']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  order?: InputMaybe<ITransactionTypeSortFields>;
  query?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindAndCountUserEntityArgs = {
  ableScanDoc?: InputMaybe<Scalars['Boolean']['input']>;
  address1?: InputMaybe<Scalars['String']['input']>;
  address2?: InputMaybe<Scalars['String']['input']>;
  backgroundCheckReport?: InputMaybe<Scalars['String']['input']>;
  certifications?: InputMaybe<Scalars['String']['input']>;
  city?: InputMaybe<Scalars['String']['input']>;
  companyRole?: InputMaybe<CompanyRoleType>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  docShippingAddress?: InputMaybe<Scalars['JSONObject']['input']>;
  email?: InputMaybe<Scalars['String']['input']>;
  firstName?: InputMaybe<Scalars['String']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  insurancePolicies?: InputMaybe<Scalars['String']['input']>;
  isVerified?: InputMaybe<Scalars['Boolean']['input']>;
  lastName?: InputMaybe<Scalars['String']['input']>;
  locationIds?: InputMaybe<Array<Scalars['String']['input']>>;
  mainLocation?: InputMaybe<Scalars['String']['input']>;
  mainLocationIds?: InputMaybe<Array<Scalars['String']['input']>>;
  notaryCommissionLicense?: InputMaybe<Scalars['String']['input']>;
  order?: InputMaybe<IUserSortFields>;
  password?: InputMaybe<Scalars['String']['input']>;
  paymentAddress?: InputMaybe<Scalars['JSONObject']['input']>;
  paymentDetail?: InputMaybe<Scalars['String']['input']>;
  query?: InputMaybe<Scalars['String']['input']>;
  role?: InputMaybe<RoleType>;
  shippingAddress?: InputMaybe<Scalars['String']['input']>;
  sortAssignedSignatoryTransaction?: InputMaybe<Scalars['String']['input']>;
  sortAssignedTransaction?: InputMaybe<Scalars['String']['input']>;
  sortDefaultSignatory?: InputMaybe<Scalars['String']['input']>;
  state?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<StatusType>;
  taxInformation?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  userAddress?: InputMaybe<Scalars['JSONObject']['input']>;
  zip?: InputMaybe<Scalars['String']['input']>;
};

export type IQueryFindAndCountUserFavoriteEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  favoredUser?: InputMaybe<Scalars['String']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  query?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  user?: InputMaybe<Scalars['String']['input']>;
};

export type IQueryFindAndCountUserGroupEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  query?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindAndCountUserRatingEntityArgs = {
  appointment?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  query?: InputMaybe<Scalars['String']['input']>;
  ratedUser?: InputMaybe<Scalars['String']['input']>;
  raterUser?: InputMaybe<Scalars['String']['input']>;
  rating: Scalars['Float']['input'];
  review?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindAndCountUserReviewEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  query?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindAndCountUserToGroupEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  query?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindAndCountUsersLocationsEntityArgs = {
  clientPermission?: InputMaybe<Scalars['Boolean']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  location?: InputMaybe<Scalars['String']['input']>;
  manageLocationsPermission?: InputMaybe<Scalars['Boolean']['input']>;
  manageUsersPermission?: InputMaybe<Scalars['Boolean']['input']>;
  query?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  user?: InputMaybe<Scalars['String']['input']>;
};

export type IQueryFindAndCountWorkdayEntityArgs = {
  availability?: InputMaybe<Scalars['Boolean']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  day?: InputMaybe<DateName>;
  id?: InputMaybe<Scalars['String']['input']>;
  query?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindAndCountWorktimeEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  from?: InputMaybe<Scalars['String']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  query?: InputMaybe<Scalars['String']['input']>;
  to?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindAppointmentEntityArgs = {
  assignmentStatus?: InputMaybe<Scalars['String']['input']>;
  autoGenShippingLabel?: InputMaybe<Scalars['Boolean']['input']>;
  clientInPersonFee?: InputMaybe<Scalars['Float']['input']>;
  clientRONFee?: InputMaybe<Scalars['Float']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  documentStatus?: InputMaybe<Scalars['String']['input']>;
  duration?: InputMaybe<Scalars['Float']['input']>;
  fromDate?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  locationIds?: InputMaybe<Array<Scalars['String']['input']>>;
  notary?: InputMaybe<Scalars['String']['input']>;
  notaryGetInPerson?: InputMaybe<Scalars['Float']['input']>;
  notaryGetRON?: InputMaybe<Scalars['Float']['input']>;
  onlyMine?: InputMaybe<Scalars['Boolean']['input']>;
  order?: InputMaybe<IAppointmentSortFields>;
  pagination?: InputMaybe<IPageOptionsDto>;
  priorityId?: InputMaybe<Scalars['String']['input']>;
  query?: InputMaybe<Scalars['String']['input']>;
  state?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<Scalars['String']['input']>;
  toDate?: InputMaybe<Scalars['DateTime']['input']>;
  transaction?: InputMaybe<Scalars['String']['input']>;
  type?: InputMaybe<ScheduledNotaryType>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  withDistance?: InputMaybe<Scalars['Boolean']['input']>;
};

export type IQueryFindAppointmentEntityWithDistanceArgs = {
  assignmentStatus?: InputMaybe<Scalars['String']['input']>;
  autoGenShippingLabel?: InputMaybe<Scalars['Boolean']['input']>;
  clientInPersonFee?: InputMaybe<Scalars['Float']['input']>;
  clientRONFee?: InputMaybe<Scalars['Float']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  documentStatus?: InputMaybe<Scalars['String']['input']>;
  duration?: InputMaybe<Scalars['Float']['input']>;
  fromDate?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  locationIds?: InputMaybe<Array<Scalars['String']['input']>>;
  notary?: InputMaybe<Scalars['String']['input']>;
  notaryGetInPerson?: InputMaybe<Scalars['Float']['input']>;
  notaryGetRON?: InputMaybe<Scalars['Float']['input']>;
  onlyMine?: InputMaybe<Scalars['Boolean']['input']>;
  order?: InputMaybe<IAppointmentSortFields>;
  pagination?: InputMaybe<IPageOptionsDto>;
  priorityId?: InputMaybe<Scalars['String']['input']>;
  query?: InputMaybe<Scalars['String']['input']>;
  state?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<Scalars['String']['input']>;
  toDate?: InputMaybe<Scalars['DateTime']['input']>;
  transaction?: InputMaybe<Scalars['String']['input']>;
  type?: InputMaybe<ScheduledNotaryType>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  withDistance?: InputMaybe<Scalars['Boolean']['input']>;
};

export type IQueryFindAssignmentEntityArgs = {
  appointment?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  notary?: InputMaybe<Scalars['String']['input']>;
  pagination?: InputMaybe<IPageOptionsDto>;
  query?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<AssignmentStatus>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindByIdAppointmentEntityArgs = {
  id: Scalars['String']['input'];
};

export type IQueryFindByIdAssignmentEntityArgs = {
  id: Scalars['String']['input'];
};

export type IQueryFindByIdChatRelationEntityArgs = {
  id: Scalars['String']['input'];
};

export type IQueryFindByIdChatRoomEntityArgs = {
  id: Scalars['String']['input'];
};

export type IQueryFindByIdCompanyEntityArgs = {
  id: Scalars['String']['input'];
};

export type IQueryFindByIdContactEntityArgs = {
  id: Scalars['String']['input'];
};

export type IQueryFindByIdDocumentEntityArgs = {
  id: Scalars['String']['input'];
};

export type IQueryFindByIdEmailEntityArgs = {
  id: Scalars['String']['input'];
};

export type IQueryFindByIdFileEntityArgs = {
  id: Scalars['String']['input'];
};

export type IQueryFindByIdInvoiceDetailEntityArgs = {
  id: Scalars['String']['input'];
};

export type IQueryFindByIdInvoiceEntityArgs = {
  id: Scalars['String']['input'];
};

export type IQueryFindByIdLocationEntityArgs = {
  id: Scalars['String']['input'];
};

export type IQueryFindByIdLoggerEntityArgs = {
  id: Scalars['String']['input'];
};

export type IQueryFindByIdMessageEntityArgs = {
  id: Scalars['String']['input'];
};

export type IQueryFindByIdNegotiationEntityArgs = {
  id: Scalars['String']['input'];
};

export type IQueryFindByIdNotaryUploadDocumentEntityArgs = {
  id: Scalars['String']['input'];
};

export type IQueryFindByIdPaymentEntityArgs = {
  id: Scalars['String']['input'];
};

export type IQueryFindByIdPriceEntityArgs = {
  id: Scalars['String']['input'];
};

export type IQueryFindByIdPriceSettingEntityArgs = {
  id: Scalars['String']['input'];
};

export type IQueryFindByIdReturnedDocumentFeedbackEntityArgs = {
  id: Scalars['String']['input'];
};

export type IQueryFindByIdServiceTypeEntityArgs = {
  id: Scalars['String']['input'];
};

export type IQueryFindByIdTransactionEntityArgs = {
  id: Scalars['String']['input'];
};

export type IQueryFindByIdTransactionTypeEntityArgs = {
  id: Scalars['String']['input'];
};

export type IQueryFindByIdUserEntityArgs = {
  id: Scalars['String']['input'];
};

export type IQueryFindByIdUserFavoriteEntityArgs = {
  id: Scalars['String']['input'];
};

export type IQueryFindByIdUserGroupEntityArgs = {
  id: Scalars['String']['input'];
};

export type IQueryFindByIdUserRatingEntityArgs = {
  id: Scalars['String']['input'];
};

export type IQueryFindByIdUserReviewEntityArgs = {
  id: Scalars['String']['input'];
};

export type IQueryFindByIdUserToGroupEntityArgs = {
  id: Scalars['String']['input'];
};

export type IQueryFindByIdUsersLocationsEntityArgs = {
  id: Scalars['String']['input'];
};

export type IQueryFindByIdWorkdayEntityArgs = {
  id: Scalars['String']['input'];
};

export type IQueryFindByIdWorktimeEntityArgs = {
  id: Scalars['String']['input'];
};

export type IQueryFindChatRelationEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  pagination?: InputMaybe<IPageOptionsDto>;
  query?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindChatRoomEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  pagination?: InputMaybe<IPageOptionsDto>;
  query?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindCompanyEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  order?: InputMaybe<ICompanySortFields>;
  pagination?: InputMaybe<IPageOptionsDto>;
  query?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindContactEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  number?: InputMaybe<Scalars['String']['input']>;
  numberType?: InputMaybe<NumberType>;
  pagination?: InputMaybe<IPageOptionsDto>;
  priority?: InputMaybe<Scalars['Int']['input']>;
  query?: InputMaybe<Scalars['String']['input']>;
  type?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindDocumentEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  details?: InputMaybe<Scalars['JSONObject']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  pagination?: InputMaybe<IPageOptionsDto>;
  query?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<DocumentStatus>;
  subType?: InputMaybe<DocumentSubType>;
  type?: InputMaybe<DocumentType>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindEmailEntityArgs = {
  address?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  pagination?: InputMaybe<IPageOptionsDto>;
  priority?: InputMaybe<Scalars['Int']['input']>;
  query?: InputMaybe<Scalars['String']['input']>;
  type?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindFileEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  document?: InputMaybe<Scalars['String']['input']>;
  extension?: InputMaybe<Scalars['String']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pagination?: InputMaybe<IPageOptionsDto>;
  path?: InputMaybe<Scalars['String']['input']>;
  pipeFrom?: InputMaybe<Scalars['String']['input']>;
  query?: InputMaybe<Scalars['String']['input']>;
  type?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  user?: InputMaybe<Scalars['String']['input']>;
};

export type IQueryFindInvoiceCompanyEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  hasBalance?: InputMaybe<Scalars['Boolean']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  order?: InputMaybe<ICompanySortFields>;
  pagination?: InputMaybe<IPageOptionsDto>;
  query?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindInvoiceDetailEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  pagination?: InputMaybe<IPageOptionsDto>;
  query?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindInvoiceEntityArgs = {
  company?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  hasBalance?: InputMaybe<Scalars['Boolean']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  invoiceId?: InputMaybe<Scalars['String']['input']>;
  notary?: InputMaybe<Scalars['String']['input']>;
  order?: InputMaybe<IInvoiceSortFields>;
  pagination?: InputMaybe<IPageOptionsDto>;
  query?: InputMaybe<Scalars['String']['input']>;
  target?: InputMaybe<Scalars['String']['input']>;
  transaction?: InputMaybe<Scalars['String']['input']>;
  type?: InputMaybe<InvoiceType>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindInvoiceUserEntityArgs = {
  ableScanDoc?: InputMaybe<Scalars['Boolean']['input']>;
  address1?: InputMaybe<Scalars['String']['input']>;
  address2?: InputMaybe<Scalars['String']['input']>;
  backgroundCheckReport?: InputMaybe<Scalars['String']['input']>;
  certifications?: InputMaybe<Scalars['String']['input']>;
  city?: InputMaybe<Scalars['String']['input']>;
  companyRole?: InputMaybe<CompanyRoleType>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  docShippingAddress?: InputMaybe<Scalars['JSONObject']['input']>;
  email?: InputMaybe<Scalars['String']['input']>;
  firstName?: InputMaybe<Scalars['String']['input']>;
  hasBalance?: InputMaybe<Scalars['Boolean']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  insurancePolicies?: InputMaybe<Scalars['String']['input']>;
  isVerified?: InputMaybe<Scalars['Boolean']['input']>;
  lastName?: InputMaybe<Scalars['String']['input']>;
  locationIds?: InputMaybe<Array<Scalars['String']['input']>>;
  mainLocation?: InputMaybe<Scalars['String']['input']>;
  mainLocationIds?: InputMaybe<Array<Scalars['String']['input']>>;
  notaryCommissionLicense?: InputMaybe<Scalars['String']['input']>;
  order?: InputMaybe<IUserSortFields>;
  pagination?: InputMaybe<IPageOptionsDto>;
  password?: InputMaybe<Scalars['String']['input']>;
  paymentAddress?: InputMaybe<Scalars['JSONObject']['input']>;
  paymentDetail?: InputMaybe<Scalars['String']['input']>;
  query?: InputMaybe<Scalars['String']['input']>;
  role?: InputMaybe<RoleType>;
  shippingAddress?: InputMaybe<Scalars['String']['input']>;
  sortAssignedSignatoryTransaction?: InputMaybe<Scalars['String']['input']>;
  sortAssignedTransaction?: InputMaybe<Scalars['String']['input']>;
  sortDefaultSignatory?: InputMaybe<Scalars['String']['input']>;
  state?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<StatusType>;
  taxInformation?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  userAddress?: InputMaybe<Scalars['JSONObject']['input']>;
  zip?: InputMaybe<Scalars['String']['input']>;
};

export type IQueryFindLocationEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  number?: InputMaybe<Scalars['String']['input']>;
  pagination?: InputMaybe<IPageOptionsDto>;
  query?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindLoggerEntityArgs = {
  activityType?: InputMaybe<ActivityLogEnum>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  order?: InputMaybe<ILoggerSortFields>;
  pagination?: InputMaybe<IPageOptionsDto>;
  query?: InputMaybe<Scalars['String']['input']>;
  transaction?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  user?: InputMaybe<Scalars['String']['input']>;
};

export type IQueryFindMessageEntityArgs = {
  appointment?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  from?: InputMaybe<Scalars['String']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  message?: InputMaybe<Scalars['String']['input']>;
  pagination?: InputMaybe<IPageOptionsDto>;
  query?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<MessageStatusEnum>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindNegotiationEntityArgs = {
  assignment?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  desiredPrice?: InputMaybe<Scalars['Float']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  message?: InputMaybe<Scalars['String']['input']>;
  order?: InputMaybe<INegotiationSortFields>;
  pagination?: InputMaybe<IPageOptionsDto>;
  query?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<NegotiationStatus>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  user?: InputMaybe<Scalars['String']['input']>;
};

export type IQueryFindNegotiationsInNotaryAssignmentArgs = {
  assignmentId: Scalars['String']['input'];
  order?: InputMaybe<INegotiationSortFields>;
  pagination?: InputMaybe<IPageOptionsDto>;
};

export type IQueryFindNotaryEntityArgs = {
  appointmentAddress?: InputMaybe<Scalars['String']['input']>;
  appointmentCoordinate?: InputMaybe<Scalars['JSON']['input']>;
  dateTime?: InputMaybe<Scalars['String']['input']>;
  duration?: InputMaybe<Scalars['Float']['input']>;
  matchState?: InputMaybe<Scalars['String']['input']>;
  pagination?: InputMaybe<IPageOptionsDto>;
  query?: InputMaybe<Scalars['String']['input']>;
  requiredScanDoc?: InputMaybe<Scalars['Boolean']['input']>;
  transactionId?: InputMaybe<Scalars['String']['input']>;
};

export type IQueryFindNotaryUploadDocumentEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  details?: InputMaybe<Scalars['String']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  pagination?: InputMaybe<IPageOptionsDto>;
  query?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindOneAppointmentEntityArgs = {
  assignmentStatus?: InputMaybe<Scalars['String']['input']>;
  autoGenShippingLabel?: InputMaybe<Scalars['Boolean']['input']>;
  clientInPersonFee?: InputMaybe<Scalars['Float']['input']>;
  clientRONFee?: InputMaybe<Scalars['Float']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  documentStatus?: InputMaybe<Scalars['String']['input']>;
  duration?: InputMaybe<Scalars['Float']['input']>;
  fromDate?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  locationIds?: InputMaybe<Array<Scalars['String']['input']>>;
  notary?: InputMaybe<Scalars['String']['input']>;
  notaryGetInPerson?: InputMaybe<Scalars['Float']['input']>;
  notaryGetRON?: InputMaybe<Scalars['Float']['input']>;
  onlyMine?: InputMaybe<Scalars['Boolean']['input']>;
  order?: InputMaybe<IAppointmentSortFields>;
  priorityId?: InputMaybe<Scalars['String']['input']>;
  state?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<Scalars['String']['input']>;
  toDate?: InputMaybe<Scalars['DateTime']['input']>;
  transaction?: InputMaybe<Scalars['String']['input']>;
  type?: InputMaybe<ScheduledNotaryType>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  withDistance?: InputMaybe<Scalars['Boolean']['input']>;
};

export type IQueryFindOneAssignmentEntityArgs = {
  appointment?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  notary?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<AssignmentStatus>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindOneChatRelationEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindOneChatRoomEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindOneCompanyEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  order?: InputMaybe<ICompanySortFields>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindOneContactEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  number?: InputMaybe<Scalars['String']['input']>;
  numberType?: InputMaybe<NumberType>;
  priority?: InputMaybe<Scalars['Int']['input']>;
  type?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindOneDocumentEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  details?: InputMaybe<Scalars['JSONObject']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<DocumentStatus>;
  subType?: InputMaybe<DocumentSubType>;
  type?: InputMaybe<DocumentType>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindOneEmailEntityArgs = {
  address?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  priority?: InputMaybe<Scalars['Int']['input']>;
  type?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindOneFileEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  document?: InputMaybe<Scalars['String']['input']>;
  extension?: InputMaybe<Scalars['String']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  path?: InputMaybe<Scalars['String']['input']>;
  pipeFrom?: InputMaybe<Scalars['String']['input']>;
  type?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  user?: InputMaybe<Scalars['String']['input']>;
};

export type IQueryFindOneInvoiceDetailEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindOneInvoiceEntityArgs = {
  company?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  hasBalance?: InputMaybe<Scalars['Boolean']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  invoiceId?: InputMaybe<Scalars['String']['input']>;
  notary?: InputMaybe<Scalars['String']['input']>;
  order?: InputMaybe<IInvoiceSortFields>;
  target?: InputMaybe<Scalars['String']['input']>;
  transaction?: InputMaybe<Scalars['String']['input']>;
  type?: InputMaybe<InvoiceType>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindOneLocationEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  number?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindOneLoggerEntityArgs = {
  activityType?: InputMaybe<ActivityLogEnum>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  order?: InputMaybe<ILoggerSortFields>;
  transaction?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  user?: InputMaybe<Scalars['String']['input']>;
};

export type IQueryFindOneMessageEntityArgs = {
  appointment?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  from?: InputMaybe<Scalars['String']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  message?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<MessageStatusEnum>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindOneNegotiationEntityArgs = {
  assignment?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  desiredPrice?: InputMaybe<Scalars['Float']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  message?: InputMaybe<Scalars['String']['input']>;
  order?: InputMaybe<INegotiationSortFields>;
  status?: InputMaybe<NegotiationStatus>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  user?: InputMaybe<Scalars['String']['input']>;
};

export type IQueryFindOneNotaryUploadDocumentEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  details?: InputMaybe<Scalars['String']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindOnePaymentEntityArgs = {
  amount?: InputMaybe<Scalars['Float']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  method?: InputMaybe<PaymentMethod>;
  order?: InputMaybe<IPaymentSortFields>;
  reference?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindOnePriceEntityArgs = {
  appointment?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  transaction?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindOnePriceSettingEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindOneReturnedDocumentArgs = {
  appointment: Scalars['String']['input'];
  version?: InputMaybe<Scalars['Float']['input']>;
};

export type IQueryFindOneReturnedDocumentFeedbackEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  notaryUploadDocument?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  user?: InputMaybe<Scalars['String']['input']>;
};

export type IQueryFindOneServiceTypeEntityArgs = {
  company?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  description?: InputMaybe<Scalars['String']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  order?: InputMaybe<IServiceTypeSortFields>;
  transactionType?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindOneSignatoryArgs = {
  email: Scalars['String']['input'];
};

export type IQueryFindOneTransactionEntityArgs = {
  assignerIds?: InputMaybe<Array<Scalars['String']['input']>>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  isPaid?: InputMaybe<Scalars['Boolean']['input']>;
  locationIds?: InputMaybe<Array<Scalars['String']['input']>>;
  onlyMine?: InputMaybe<Scalars['Boolean']['input']>;
  order?: InputMaybe<ITransactionSortFields>;
  query?: InputMaybe<Scalars['String']['input']>;
  reference?: InputMaybe<Scalars['String']['input']>;
  requiredScanDoc?: InputMaybe<Scalars['Boolean']['input']>;
  status?: InputMaybe<TransactionStatusEnum>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  withoutNotary?: InputMaybe<Scalars['Boolean']['input']>;
};

export type IQueryFindOneTransactionTypeEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  description?: InputMaybe<Scalars['String']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  order?: InputMaybe<ITransactionTypeSortFields>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindOneUserEntityArgs = {
  ableScanDoc?: InputMaybe<Scalars['Boolean']['input']>;
  address1?: InputMaybe<Scalars['String']['input']>;
  address2?: InputMaybe<Scalars['String']['input']>;
  backgroundCheckReport?: InputMaybe<Scalars['String']['input']>;
  certifications?: InputMaybe<Scalars['String']['input']>;
  city?: InputMaybe<Scalars['String']['input']>;
  companyRole?: InputMaybe<CompanyRoleType>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  docShippingAddress?: InputMaybe<Scalars['JSONObject']['input']>;
  email?: InputMaybe<Scalars['String']['input']>;
  firstName?: InputMaybe<Scalars['String']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  insurancePolicies?: InputMaybe<Scalars['String']['input']>;
  isVerified?: InputMaybe<Scalars['Boolean']['input']>;
  lastName?: InputMaybe<Scalars['String']['input']>;
  locationIds?: InputMaybe<Array<Scalars['String']['input']>>;
  mainLocation?: InputMaybe<Scalars['String']['input']>;
  mainLocationIds?: InputMaybe<Array<Scalars['String']['input']>>;
  notaryCommissionLicense?: InputMaybe<Scalars['String']['input']>;
  order?: InputMaybe<IUserSortFields>;
  password?: InputMaybe<Scalars['String']['input']>;
  paymentAddress?: InputMaybe<Scalars['JSONObject']['input']>;
  paymentDetail?: InputMaybe<Scalars['String']['input']>;
  role?: InputMaybe<RoleType>;
  shippingAddress?: InputMaybe<Scalars['String']['input']>;
  sortAssignedSignatoryTransaction?: InputMaybe<Scalars['String']['input']>;
  sortAssignedTransaction?: InputMaybe<Scalars['String']['input']>;
  sortDefaultSignatory?: InputMaybe<Scalars['String']['input']>;
  state?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<StatusType>;
  taxInformation?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  userAddress?: InputMaybe<Scalars['JSONObject']['input']>;
  zip?: InputMaybe<Scalars['String']['input']>;
};

export type IQueryFindOneUserFavoriteEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  favoredUser?: InputMaybe<Scalars['String']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  user?: InputMaybe<Scalars['String']['input']>;
};

export type IQueryFindOneUserGroupEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindOneUserRatingEntityArgs = {
  appointment?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  ratedUser?: InputMaybe<Scalars['String']['input']>;
  raterUser?: InputMaybe<Scalars['String']['input']>;
  rating: Scalars['Float']['input'];
  review?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindOneUserReviewEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindOneUserToGroupEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindOneUsersLocationsEntityArgs = {
  clientPermission?: InputMaybe<Scalars['Boolean']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  location?: InputMaybe<Scalars['String']['input']>;
  manageLocationsPermission?: InputMaybe<Scalars['Boolean']['input']>;
  manageUsersPermission?: InputMaybe<Scalars['Boolean']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  user?: InputMaybe<Scalars['String']['input']>;
};

export type IQueryFindOneWorkdayEntityArgs = {
  availability?: InputMaybe<Scalars['Boolean']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  day?: InputMaybe<DateName>;
  id?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindOneWorktimeEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  from?: InputMaybe<Scalars['String']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  to?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindPaymentEntityArgs = {
  amount?: InputMaybe<Scalars['Float']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  method?: InputMaybe<PaymentMethod>;
  order?: InputMaybe<IPaymentSortFields>;
  pagination?: InputMaybe<IPageOptionsDto>;
  query?: InputMaybe<Scalars['String']['input']>;
  reference?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindPriceEntityArgs = {
  appointment?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  pagination?: InputMaybe<IPageOptionsDto>;
  query?: InputMaybe<Scalars['String']['input']>;
  transaction?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindPriceSettingEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  pagination?: InputMaybe<IPageOptionsDto>;
  query?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindReturnedDocumentFeedbackEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  notaryUploadDocument?: InputMaybe<Scalars['String']['input']>;
  pagination?: InputMaybe<IPageOptionsDto>;
  query?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  user?: InputMaybe<Scalars['String']['input']>;
};

export type IQueryFindServiceTransactionTypeCompanyEntityArgs = {
  pagination?: InputMaybe<IPageOptionsDto>;
  query?: InputMaybe<Scalars['String']['input']>;
  transactionType: Scalars['String']['input'];
};

export type IQueryFindServiceTransactionTypeUserEntityArgs = {
  pagination?: InputMaybe<IPageOptionsDto>;
  query?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<StatusType>;
  transactionType: Scalars['String']['input'];
};

export type IQueryFindServiceTypeByClientCompanyArgs = {
  company?: InputMaybe<Scalars['String']['input']>;
  companyId?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  description?: InputMaybe<Scalars['String']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  order?: InputMaybe<IServiceTypeSortFields>;
  pagination?: InputMaybe<IPageOptionsDto>;
  transactionType?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindServiceTypeEntityArgs = {
  company?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  description?: InputMaybe<Scalars['String']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  order?: InputMaybe<IServiceTypeSortFields>;
  pagination?: InputMaybe<IPageOptionsDto>;
  query?: InputMaybe<Scalars['String']['input']>;
  transactionType?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindSignatoryUserEntityArgs = {
  ableScanDoc?: InputMaybe<Scalars['Boolean']['input']>;
  address1?: InputMaybe<Scalars['String']['input']>;
  address2?: InputMaybe<Scalars['String']['input']>;
  backgroundCheckReport?: InputMaybe<Scalars['String']['input']>;
  certifications?: InputMaybe<Scalars['String']['input']>;
  city?: InputMaybe<Scalars['String']['input']>;
  companyRole?: InputMaybe<CompanyRoleType>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  docShippingAddress?: InputMaybe<Scalars['JSONObject']['input']>;
  email?: InputMaybe<Scalars['String']['input']>;
  firstName?: InputMaybe<Scalars['String']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  insurancePolicies?: InputMaybe<Scalars['String']['input']>;
  isVerified?: InputMaybe<Scalars['Boolean']['input']>;
  lastName?: InputMaybe<Scalars['String']['input']>;
  locationIds?: InputMaybe<Array<Scalars['String']['input']>>;
  mainLocation?: InputMaybe<Scalars['String']['input']>;
  mainLocationIds?: InputMaybe<Array<Scalars['String']['input']>>;
  notaryCommissionLicense?: InputMaybe<Scalars['String']['input']>;
  order?: InputMaybe<IUserSortFields>;
  pagination?: InputMaybe<IPageOptionsDto>;
  password?: InputMaybe<Scalars['String']['input']>;
  paymentAddress?: InputMaybe<Scalars['JSONObject']['input']>;
  paymentDetail?: InputMaybe<Scalars['String']['input']>;
  query?: InputMaybe<Scalars['String']['input']>;
  role?: InputMaybe<RoleType>;
  shippingAddress?: InputMaybe<Scalars['String']['input']>;
  sortAssignedSignatoryTransaction?: InputMaybe<Scalars['String']['input']>;
  sortAssignedTransaction?: InputMaybe<Scalars['String']['input']>;
  sortDefaultSignatory?: InputMaybe<Scalars['String']['input']>;
  state?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<StatusType>;
  taxInformation?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  userAddress?: InputMaybe<Scalars['JSONObject']['input']>;
  zip?: InputMaybe<Scalars['String']['input']>;
};

export type IQueryFindTransactionEntityArgs = {
  assignerIds?: InputMaybe<Array<Scalars['String']['input']>>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  isPaid?: InputMaybe<Scalars['Boolean']['input']>;
  locationIds?: InputMaybe<Array<Scalars['String']['input']>>;
  onlyMine?: InputMaybe<Scalars['Boolean']['input']>;
  order?: InputMaybe<ITransactionSortFields>;
  pagination?: InputMaybe<IPageOptionsDto>;
  query?: InputMaybe<Scalars['String']['input']>;
  reference?: InputMaybe<Scalars['String']['input']>;
  requiredScanDoc?: InputMaybe<Scalars['Boolean']['input']>;
  status?: InputMaybe<TransactionStatusEnum>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  withoutNotary?: InputMaybe<Scalars['Boolean']['input']>;
};

export type IQueryFindTransactionTypeEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  description?: InputMaybe<Scalars['String']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  order?: InputMaybe<ITransactionTypeSortFields>;
  pagination?: InputMaybe<IPageOptionsDto>;
  query?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindUserEntityArgs = {
  ableScanDoc?: InputMaybe<Scalars['Boolean']['input']>;
  address1?: InputMaybe<Scalars['String']['input']>;
  address2?: InputMaybe<Scalars['String']['input']>;
  backgroundCheckReport?: InputMaybe<Scalars['String']['input']>;
  certifications?: InputMaybe<Scalars['String']['input']>;
  city?: InputMaybe<Scalars['String']['input']>;
  companyRole?: InputMaybe<CompanyRoleType>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  docShippingAddress?: InputMaybe<Scalars['JSONObject']['input']>;
  email?: InputMaybe<Scalars['String']['input']>;
  firstName?: InputMaybe<Scalars['String']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  insurancePolicies?: InputMaybe<Scalars['String']['input']>;
  isVerified?: InputMaybe<Scalars['Boolean']['input']>;
  lastName?: InputMaybe<Scalars['String']['input']>;
  locationIds?: InputMaybe<Array<Scalars['String']['input']>>;
  mainLocation?: InputMaybe<Scalars['String']['input']>;
  mainLocationIds?: InputMaybe<Array<Scalars['String']['input']>>;
  notaryCommissionLicense?: InputMaybe<Scalars['String']['input']>;
  order?: InputMaybe<IUserSortFields>;
  pagination?: InputMaybe<IPageOptionsDto>;
  password?: InputMaybe<Scalars['String']['input']>;
  paymentAddress?: InputMaybe<Scalars['JSONObject']['input']>;
  paymentDetail?: InputMaybe<Scalars['String']['input']>;
  query?: InputMaybe<Scalars['String']['input']>;
  role?: InputMaybe<RoleType>;
  shippingAddress?: InputMaybe<Scalars['String']['input']>;
  sortAssignedSignatoryTransaction?: InputMaybe<Scalars['String']['input']>;
  sortAssignedTransaction?: InputMaybe<Scalars['String']['input']>;
  sortDefaultSignatory?: InputMaybe<Scalars['String']['input']>;
  state?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<StatusType>;
  taxInformation?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  userAddress?: InputMaybe<Scalars['JSONObject']['input']>;
  zip?: InputMaybe<Scalars['String']['input']>;
};

export type IQueryFindUserEntityWithRoleArgs = {
  ableScanDoc?: InputMaybe<Scalars['Boolean']['input']>;
  address1?: InputMaybe<Scalars['String']['input']>;
  address2?: InputMaybe<Scalars['String']['input']>;
  backgroundCheckReport?: InputMaybe<Scalars['String']['input']>;
  certifications?: InputMaybe<Scalars['String']['input']>;
  city?: InputMaybe<Scalars['String']['input']>;
  companyRole?: InputMaybe<CompanyRoleType>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  docShippingAddress?: InputMaybe<Scalars['JSONObject']['input']>;
  email?: InputMaybe<Scalars['String']['input']>;
  firstName?: InputMaybe<Scalars['String']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  insurancePolicies?: InputMaybe<Scalars['String']['input']>;
  isVerified?: InputMaybe<Scalars['Boolean']['input']>;
  lastName?: InputMaybe<Scalars['String']['input']>;
  locationIds?: InputMaybe<Array<Scalars['String']['input']>>;
  mainLocation?: InputMaybe<Scalars['String']['input']>;
  mainLocationIds?: InputMaybe<Array<Scalars['String']['input']>>;
  notaryCommissionLicense?: InputMaybe<Scalars['String']['input']>;
  order?: InputMaybe<IUserSortFields>;
  pagination?: InputMaybe<IPageOptionsDto>;
  password?: InputMaybe<Scalars['String']['input']>;
  paymentAddress?: InputMaybe<Scalars['JSONObject']['input']>;
  paymentDetail?: InputMaybe<Scalars['String']['input']>;
  query?: InputMaybe<Scalars['String']['input']>;
  role?: InputMaybe<RoleType>;
  shippingAddress?: InputMaybe<Scalars['String']['input']>;
  sortAssignedSignatoryTransaction?: InputMaybe<Scalars['String']['input']>;
  sortAssignedTransaction?: InputMaybe<Scalars['String']['input']>;
  sortDefaultSignatory?: InputMaybe<Scalars['String']['input']>;
  state?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<StatusType>;
  taxInformation?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  userAddress?: InputMaybe<Scalars['JSONObject']['input']>;
  zip?: InputMaybe<Scalars['String']['input']>;
};

export type IQueryFindUserFavoriteEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  favoredUser?: InputMaybe<Scalars['String']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  pagination?: InputMaybe<IPageOptionsDto>;
  query?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  user?: InputMaybe<Scalars['String']['input']>;
};

export type IQueryFindUserGroupEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  pagination?: InputMaybe<IPageOptionsDto>;
  query?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindUserRatingEntityArgs = {
  appointment?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  pagination?: InputMaybe<IPageOptionsDto>;
  query?: InputMaybe<Scalars['String']['input']>;
  ratedUser?: InputMaybe<Scalars['String']['input']>;
  raterUser?: InputMaybe<Scalars['String']['input']>;
  rating: Scalars['Float']['input'];
  review?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindUserReviewEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  pagination?: InputMaybe<IPageOptionsDto>;
  query?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindUserToGroupEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  pagination?: InputMaybe<IPageOptionsDto>;
  query?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindUsersLocationsEntityArgs = {
  clientPermission?: InputMaybe<Scalars['Boolean']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  location?: InputMaybe<Scalars['String']['input']>;
  manageLocationsPermission?: InputMaybe<Scalars['Boolean']['input']>;
  manageUsersPermission?: InputMaybe<Scalars['Boolean']['input']>;
  pagination?: InputMaybe<IPageOptionsDto>;
  query?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  user?: InputMaybe<Scalars['String']['input']>;
};

export type IQueryFindWorkdayEntityArgs = {
  availability?: InputMaybe<Scalars['Boolean']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  day?: InputMaybe<DateName>;
  id?: InputMaybe<Scalars['String']['input']>;
  pagination?: InputMaybe<IPageOptionsDto>;
  query?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryFindWorktimeEntityArgs = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  from?: InputMaybe<Scalars['String']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  pagination?: InputMaybe<IPageOptionsDto>;
  query?: InputMaybe<Scalars['String']['input']>;
  to?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IQueryGetChatRoomConversationsArgs = {
  pagination?: InputMaybe<IPageOptionsDto>;
  query?: InputMaybe<Scalars['String']['input']>;
  transaction?: InputMaybe<Scalars['String']['input']>;
};

export type IQueryGetManySignedUrlsArgs = {
  fileList: Array<ISignedUrlFileInput>;
};

export type IQueryGetMessagesArgs = {
  chatRoom?: InputMaybe<Scalars['String']['input']>;
  pagination?: InputMaybe<IPageOptionsDto>;
  toTime?: InputMaybe<Scalars['String']['input']>;
  trigger?: InputMaybe<Scalars['Boolean']['input']>;
};

export type IQueryGetNotificationsArgs = {
  id: Scalars['String']['input'];
};

export type IQueryGetOneTransactionArgs = {
  id: Scalars['String']['input'];
};

export type IQueryGetSignedUrlArgs = {
  companyId?: InputMaybe<Scalars['String']['input']>;
  documentId?: InputMaybe<Scalars['String']['input']>;
  isAvatar?: InputMaybe<Scalars['Boolean']['input']>;
  name: Scalars['String']['input'];
  type: Scalars['String']['input'];
  userId: Scalars['String']['input'];
};

export type IQueryGetTransactionsArgs = {
  assignerIds?: InputMaybe<Array<Scalars['String']['input']>>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  isPaid?: InputMaybe<Scalars['Boolean']['input']>;
  locationIds?: InputMaybe<Array<Scalars['String']['input']>>;
  onlyMine?: InputMaybe<Scalars['Boolean']['input']>;
  order?: InputMaybe<ITransactionSortFields>;
  pagination?: InputMaybe<IPageOptionsDto>;
  query?: InputMaybe<Scalars['String']['input']>;
  reference?: InputMaybe<Scalars['String']['input']>;
  requiredScanDoc?: InputMaybe<Scalars['Boolean']['input']>;
  status?: InputMaybe<TransactionStatusEnum>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  withoutNotary?: InputMaybe<Scalars['Boolean']['input']>;
};

export type IQueryGetUserRatingByRatedUserIdArgs = {
  pagination?: InputMaybe<IPageOptionsDto>;
  ratedUserId: Scalars['String']['input'];
};

export type IReturnedDocumentFeedback = {
  content?: Maybe<Scalars['String']['output']>;
  createdAt: Scalars['DateTime']['output'];
  deletedAt?: Maybe<Scalars['DateTime']['output']>;
  files?: Maybe<Array<IFile>>;
  id: Scalars['String']['output'];
  status: DocumentFeedbackStatus;
  updatedAt?: Maybe<Scalars['DateTime']['output']>;
  user?: Maybe<IUser>;
};

export type IReturnedDocumentFeedbackEntityPageDto = {
  data: Array<IReturnedDocumentFeedback>;
  meta: IPageMetaDto;
};

export type IReturnedDocumentFeedbackEntityWithCount = {
  count: Scalars['Int']['output'];
  data: Array<IReturnedDocumentFeedback>;
};

export type IReturnedDocumentFeedbackInput = {
  content?: InputMaybe<Scalars['String']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  notaryUploadDocument?: InputMaybe<Scalars['String']['input']>;
  status: DocumentFeedbackStatus;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  user?: InputMaybe<Scalars['String']['input']>;
};

export enum ReviewStatusEnumType {
  APPROVED = 'APPROVED',
  CHANGE_REQUESTED = 'CHANGE_REQUESTED',
  OPEN = 'OPEN',
  REJECTED = 'REJECTED',
}

export enum RoleType {
  ADMIN = 'ADMIN',
  CLIENT = 'CLIENT',
  NOTARY = 'NOTARY',
  SIGNATORY = 'SIGNATORY',
}

export enum ScheduledNotaryType {
  IN_PERSON = 'IN_PERSON',
  RON = 'RON',
}

export type IServiceType = {
  createdAt: Scalars['DateTime']['output'];
  defaultPrice: IPriceSetting;
  deletedAt?: Maybe<Scalars['DateTime']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  id: Scalars['String']['output'];
  name?: Maybe<Scalars['String']['output']>;
  transactionTypes: Array<ITransactionType>;
  transactionTypesByClientCompany: Array<ITransactionType>;
  updatedAt?: Maybe<Scalars['DateTime']['output']>;
};

export type IServiceTypeTransactionTypesArgs = {
  id?: InputMaybe<Scalars['String']['input']>;
};

export type IServiceTypeTransactionTypesByClientCompanyArgs = {
  companyId?: InputMaybe<Scalars['String']['input']>;
};

export type IServiceTypeEntityPageDto = {
  data: Array<IServiceType>;
  meta: IPageMetaDto;
};

export type IServiceTypeEntityWithCount = {
  count: Scalars['Int']['output'];
  data: Array<IServiceType>;
};

export type IServiceTypeInput = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  defaultPriceInput?: InputMaybe<IPriceSettingInput>;
  description?: InputMaybe<Scalars['String']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IServiceTypePagination = {
  data: Array<IServiceType>;
  meta: IPageMetaDto;
};

export type IServiceTypeSortFields = {
  createdAt?: InputMaybe<OrderConstant>;
  id?: InputMaybe<OrderConstant>;
  updatedAt?: InputMaybe<OrderConstant>;
};

export type ISignedUrlFile = {
  documentId?: Maybe<Scalars['String']['output']>;
  error?: Maybe<Scalars['String']['output']>;
  id: Scalars['String']['output'];
  order?: Maybe<Scalars['Float']['output']>;
  path?: Maybe<Scalars['String']['output']>;
  pipeFrom?: Maybe<Scalars['String']['output']>;
  success: Scalars['Boolean']['output'];
  thumbnailPipeFrom?: Maybe<Scalars['String']['output']>;
  thumbnailUrl: Scalars['String']['output'];
  urls: Array<Scalars['String']['output']>;
};

export type ISignedUrlFileInput = {
  companyId?: InputMaybe<Scalars['String']['input']>;
  documentId?: InputMaybe<Scalars['String']['input']>;
  isAvatar?: InputMaybe<Scalars['Boolean']['input']>;
  name: Scalars['String']['input'];
  order?: InputMaybe<Scalars['Float']['input']>;
  size?: InputMaybe<Scalars['Float']['input']>;
  type: Scalars['String']['input'];
  uid?: InputMaybe<Scalars['String']['input']>;
  userId?: InputMaybe<Scalars['String']['input']>;
};

export enum StatusType {
  ACTIVE = 'ACTIVE',
  DISABLED = 'DISABLED',
  REGISTERED = 'REGISTERED',
  SENT = 'SENT',
}

export type ISubscription = {
  newNotification: INotification;
  subMessages: Array<IMessage>;
};

export type ISubscriptionNewNotificationArgs = {
  id: Scalars['String']['input'];
};

export type ISubscriptionSubMessagesArgs = {
  id: Scalars['String']['input'];
};

export type ISummaryPrice = {
  totalClientBalance: Scalars['Float']['output'];
  totalClientFee: Scalars['Float']['output'];
  totalClientPaid: Scalars['Float']['output'];
  totalNotaryBalance: Scalars['Float']['output'];
  totalNotaryGet: Scalars['Float']['output'];
  totalNotaryPaid: Scalars['Float']['output'];
};

export type ITransaction = {
  appointmentCount: Scalars['Float']['output'];
  appointments?: Maybe<Array<IAppointment>>;
  assignedAppointmentSignatories: Array<IUser>;
  assigners: Array<IUser>;
  clientFee: Scalars['Float']['output'];
  createdAt: Scalars['DateTime']['output'];
  createdBy: IUser;
  deletedAt?: Maybe<Scalars['DateTime']['output']>;
  description: Scalars['String']['output'];
  documents: Array<IDocument>;
  id: Scalars['String']['output'];
  isPaid?: Maybe<Scalars['Boolean']['output']>;
  location?: Maybe<ILocation>;
  notaryGet: Scalars['Float']['output'];
  payments: Array<IPayment>;
  price: IPrice;
  reference: Scalars['String']['output'];
  requiredScanDoc: Scalars['Boolean']['output'];
  returnShippingAccount?: Maybe<Scalars['JSONObject']['output']>;
  returnShippingAddress?: Maybe<Scalars['JSONObject']['output']>;
  returnShippingNumber?: Maybe<Scalars['String']['output']>;
  signatories: Array<IUser>;
  status: TransactionStatusEnum;
  transactionType: ITransactionType;
  updatedAt?: Maybe<Scalars['DateTime']['output']>;
};

export type ITransactionEntityPageDto = {
  data: Array<ITransaction>;
  meta: IPageMetaDto;
};

export type ITransactionEntityWithCount = {
  count: Scalars['Int']['output'];
  data: Array<ITransaction>;
};

export type ITransactionInput = {
  assigners?: InputMaybe<Array<IUserInput>>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  description?: InputMaybe<Scalars['String']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  location?: InputMaybe<Scalars['String']['input']>;
  notaryOffer?: InputMaybe<Scalars['Float']['input']>;
  reference?: InputMaybe<Scalars['String']['input']>;
  requiredScanDoc?: InputMaybe<Scalars['Boolean']['input']>;
  returnShippingAccount?: InputMaybe<Scalars['JSONObject']['input']>;
  returnShippingAddress?: InputMaybe<Scalars['JSONObject']['input']>;
  returnShippingNumber?: InputMaybe<Scalars['String']['input']>;
  signatoryIds?: InputMaybe<Array<Scalars['String']['input']>>;
  status?: InputMaybe<TransactionStatusEnum>;
  transactionType?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type ITransactionSortFields = {
  createdAt?: InputMaybe<OrderConstant>;
  createdBy?: InputMaybe<OrderConstant>;
  fee?: InputMaybe<OrderConstant>;
  id?: InputMaybe<OrderConstant>;
  isPaid?: InputMaybe<OrderConstant>;
  reference?: InputMaybe<OrderConstant>;
  status?: InputMaybe<OrderConstant>;
  updatedAt?: InputMaybe<OrderConstant>;
};

export enum TransactionStatusEnum {
  ACTIVE = 'ACTIVE',
  CANCELLED = 'CANCELLED',
  CLOSED = 'CLOSED',
  COMPLETED = 'COMPLETED',
  MATCHED = 'MATCHED',
}

export type ITransactionType = {
  configs?: Maybe<Scalars['JSONObject']['output']>;
  createdAt: Scalars['DateTime']['output'];
  defaultPrice: IPriceSetting;
  deletedAt?: Maybe<Scalars['DateTime']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  id: Scalars['String']['output'];
  name?: Maybe<Scalars['String']['output']>;
  serviceType: IServiceType;
  updatedAt?: Maybe<Scalars['DateTime']['output']>;
};

export type ITransactionTypeEntityPageDto = {
  data: Array<ITransactionType>;
  meta: IPageMetaDto;
};

export type ITransactionTypeEntityWithCount = {
  count: Scalars['Int']['output'];
  data: Array<ITransactionType>;
};

export type ITransactionTypeInput = {
  company?: InputMaybe<Scalars['String']['input']>;
  companyPriceInputs?: InputMaybe<Array<IPriceSettingInput>>;
  configs?: InputMaybe<Scalars['JSONObject']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  defaultPriceInput?: InputMaybe<IPriceSettingInput>;
  description?: InputMaybe<Scalars['String']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  serviceType?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  userPriceInputs?: InputMaybe<Array<IPriceSettingInput>>;
};

export type ITransactionTypeSortFields = {
  createdAt?: InputMaybe<OrderConstant>;
  id?: InputMaybe<OrderConstant>;
  updatedAt?: InputMaybe<OrderConstant>;
};

export type IUnreadCountDto = {
  chatRoomId: Scalars['String']['output'];
  unreadCount: Scalars['Float']['output'];
};

export type IUpdateAppointmentInput = {
  address?: InputMaybe<Scalars['JSONObject']['input']>;
  autoGenShippingLabel?: InputMaybe<Scalars['Boolean']['input']>;
  date?: InputMaybe<Scalars['DateTime']['input']>;
  description?: InputMaybe<Scalars['String']['input']>;
  fileIds?: InputMaybe<Array<Scalars['String']['input']>>;
  id: Scalars['String']['input'];
  isSignatoryCreated?: InputMaybe<Scalars['Boolean']['input']>;
  notaryOffer?: InputMaybe<Scalars['Int']['input']>;
  shippingOptions?: InputMaybe<Scalars['JSONObject']['input']>;
  signatoryIds?: InputMaybe<Array<Scalars['String']['input']>>;
  transactionTypeId?: InputMaybe<Scalars['String']['input']>;
  type?: InputMaybe<ScheduledNotaryType>;
};

export type IUpdateMeInput = {
  ableScanDoc?: InputMaybe<Scalars['Boolean']['input']>;
  address1?: InputMaybe<Scalars['String']['input']>;
  address2?: InputMaybe<Scalars['String']['input']>;
  city?: InputMaybe<Scalars['String']['input']>;
  companyName?: InputMaybe<Scalars['String']['input']>;
  contacts?: InputMaybe<Array<IContactInput>>;
  docShippingAddress?: InputMaybe<Scalars['JSON']['input']>;
  emailDisable?: InputMaybe<Scalars['JSON']['input']>;
  firstName?: InputMaybe<Scalars['String']['input']>;
  lastName?: InputMaybe<Scalars['String']['input']>;
  otherEmails?: InputMaybe<Array<IEmailInput>>;
  paymentAddress?: InputMaybe<Scalars['JSON']['input']>;
  state?: InputMaybe<Scalars['String']['input']>;
  zip?: InputMaybe<Scalars['String']['input']>;
};

export type IUser = {
  ableScanDoc: Scalars['Boolean']['output'];
  address1?: Maybe<Scalars['String']['output']>;
  address2?: Maybe<Scalars['String']['output']>;
  appointmentCount: Scalars['Float']['output'];
  appointments: Array<IAppointment>;
  assignedTransactions: Array<ITransaction>;
  availability?: Maybe<Array<IWorkday>>;
  availabilityTimezone?: Maybe<Scalars['String']['output']>;
  avatar?: Maybe<IFile>;
  backgroundCheckReport?: Maybe<Scalars['String']['output']>;
  backupStatus: StatusType;
  balance: Scalars['Float']['output'];
  certifications?: Maybe<Scalars['String']['output']>;
  city?: Maybe<Scalars['String']['output']>;
  company?: Maybe<ICompany>;
  companyId?: Maybe<Scalars['String']['output']>;
  companyRole?: Maybe<CompanyRoleType>;
  contacts?: Maybe<Array<IContact>>;
  coordinate?: Maybe<Scalars['JSON']['output']>;
  createdAt: Scalars['DateTime']['output'];
  createdTransactions: Array<ITransaction>;
  deletedAt?: Maybe<Scalars['DateTime']['output']>;
  docShippingAddress?: Maybe<Scalars['JSONObject']['output']>;
  documents?: Maybe<Array<IDocument>>;
  email: Scalars['String']['output'];
  emailDisable: Scalars['JSON']['output'];
  files?: Maybe<Array<IFile>>;
  firstName?: Maybe<Scalars['String']['output']>;
  groups: Array<IUserGroup>;
  id: Scalars['String']['output'];
  insurancePolicies?: Maybe<Scalars['String']['output']>;
  inviteUrl?: Maybe<Scalars['String']['output']>;
  isAssignedTransaction?: Maybe<Scalars['Boolean']['output']>;
  isAvailable?: Maybe<Scalars['Boolean']['output']>;
  isVerified: Scalars['Boolean']['output'];
  lastName?: Maybe<Scalars['String']['output']>;
  mainLocation?: Maybe<ILocation>;
  maximumDistance?: Maybe<Scalars['Float']['output']>;
  notaryCommissionLicense?: Maybe<Scalars['String']['output']>;
  notaryServiceTypes: Array<IServiceType>;
  notaryTransactions: Array<ITransaction>;
  notificationSettings: Scalars['JSON']['output'];
  otherEmails?: Maybe<Array<IEmail>>;
  paid: Scalars['Float']['output'];
  paymentAddress?: Maybe<Scalars['JSONObject']['output']>;
  paymentDetail?: Maybe<Scalars['String']['output']>;
  rating: Scalars['Float']['output'];
  reviews?: Maybe<Array<IUserReview>>;
  role: RoleType;
  shippingAddress?: Maybe<Scalars['String']['output']>;
  specificPrices?: Maybe<Array<IPriceSetting>>;
  state?: Maybe<Scalars['String']['output']>;
  status: StatusType;
  taxInformation?: Maybe<Scalars['String']['output']>;
  total: Scalars['Float']['output'];
  updatedAt?: Maybe<Scalars['DateTime']['output']>;
  userAddress?: Maybe<Scalars['JSONObject']['output']>;
  usersLocations?: Maybe<Array<IUsersLocations>>;
  zip?: Maybe<Scalars['String']['output']>;
};

export type IUserIsAssignedTransactionArgs = {
  transaction?: InputMaybe<Scalars['String']['input']>;
};

export type IUserSpecificPricesArgs = {
  transactionType?: InputMaybe<Scalars['String']['input']>;
};

export type IUserEntityPageDto = {
  data: Array<IUser>;
  meta: IPageMetaDto;
};

export type IUserEntityWithCount = {
  count: Scalars['Int']['output'];
  data: Array<IUser>;
};

export type IUserFavorite = {
  createdAt: Scalars['DateTime']['output'];
  deletedAt?: Maybe<Scalars['DateTime']['output']>;
  favoredUser: IUser;
  id: Scalars['String']['output'];
  updatedAt?: Maybe<Scalars['DateTime']['output']>;
  user: IUser;
};

export type IUserFavoriteEntityPageDto = {
  data: Array<IUserFavorite>;
  meta: IPageMetaDto;
};

export type IUserFavoriteEntityWithCount = {
  count: Scalars['Int']['output'];
  data: Array<IUserFavorite>;
};

export type IUserFavoriteInput = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  favoredUser: Scalars['String']['input'];
  id?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  user?: InputMaybe<Scalars['String']['input']>;
};

export type IUserGroup = {
  createdAt: Scalars['DateTime']['output'];
  deletedAt?: Maybe<Scalars['DateTime']['output']>;
  id: Scalars['String']['output'];
  name?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['DateTime']['output']>;
  users: Array<IUser>;
};

export type IUserGroupEntityPageDto = {
  data: Array<IUserGroup>;
  meta: IPageMetaDto;
};

export type IUserGroupEntityWithCount = {
  count: Scalars['Int']['output'];
  data: Array<IUserGroup>;
};

export type IUserGroupInput = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  group?: InputMaybe<Scalars['String']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  user?: InputMaybe<Scalars['String']['input']>;
};

export type IUserInput = {
  ableScanDoc?: InputMaybe<Scalars['Boolean']['input']>;
  address1?: InputMaybe<Scalars['String']['input']>;
  address2?: InputMaybe<Scalars['String']['input']>;
  availabilityTimezone?: InputMaybe<Scalars['String']['input']>;
  avatar?: InputMaybe<Scalars['String']['input']>;
  backgroundCheckReport?: InputMaybe<Scalars['String']['input']>;
  certifications?: InputMaybe<Scalars['String']['input']>;
  city?: InputMaybe<Scalars['String']['input']>;
  company?: InputMaybe<ICompanyInput>;
  companyRole?: InputMaybe<CompanyRoleType>;
  contactInputs?: InputMaybe<Array<IContactInput>>;
  coordinate?: InputMaybe<Scalars['JSON']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  docShippingAddress?: InputMaybe<Scalars['JSONObject']['input']>;
  email?: InputMaybe<Scalars['String']['input']>;
  emailDisable?: InputMaybe<Scalars['JSON']['input']>;
  emailInputs?: InputMaybe<Array<IEmailInput>>;
  firstName?: InputMaybe<Scalars['String']['input']>;
  forceUpdate?: InputMaybe<Scalars['Boolean']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  insurancePolicies?: InputMaybe<Scalars['String']['input']>;
  lastName?: InputMaybe<Scalars['String']['input']>;
  mainLocation?: InputMaybe<Scalars['String']['input']>;
  maximumDistance?: InputMaybe<Scalars['Float']['input']>;
  notaryCommissionLicense?: InputMaybe<Scalars['String']['input']>;
  notaryServiceTypes?: InputMaybe<Array<IServiceTypeInput>>;
  password?: InputMaybe<Scalars['String']['input']>;
  paymentAddress?: InputMaybe<Scalars['JSONObject']['input']>;
  paymentDetail?: InputMaybe<Scalars['String']['input']>;
  role?: InputMaybe<RoleType>;
  shippingAddress?: InputMaybe<Scalars['String']['input']>;
  state?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<StatusType>;
  taxInformation?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  userAddress?: InputMaybe<Scalars['JSONObject']['input']>;
  zip?: InputMaybe<Scalars['String']['input']>;
};

export type IUserRating = {
  appointment: IAppointment;
  createdAt: Scalars['DateTime']['output'];
  deletedAt?: Maybe<Scalars['DateTime']['output']>;
  id: Scalars['String']['output'];
  ratedUser: IUser;
  raterUser: IUser;
  rating: Scalars['Float']['output'];
  review?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['DateTime']['output']>;
};

export type IUserRatingEntityPageDto = {
  data: Array<IUserRating>;
  meta: IPageMetaDto;
};

export type IUserRatingEntityWithCount = {
  count: Scalars['Int']['output'];
  data: Array<IUserRating>;
};

export type IUserRatingInput = {
  appointment: Scalars['String']['input'];
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  ratedUser: Scalars['String']['input'];
  raterUser?: InputMaybe<Scalars['String']['input']>;
  rating: Scalars['Float']['input'];
  review?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IUserRatingWithAverage = {
  average: Scalars['Float']['output'];
  count: Scalars['Int']['output'];
  data: Array<IUserRating>;
  meta: IPageMetaDto;
};

export type IUserReview = {
  createdAt: Scalars['DateTime']['output'];
  deletedAt?: Maybe<Scalars['DateTime']['output']>;
  details?: Maybe<Scalars['JSONObject']['output']>;
  id: Scalars['String']['output'];
  status: ReviewStatusEnumType;
  updatedAt?: Maybe<Scalars['DateTime']['output']>;
  user: IUser;
};

export type IUserReviewEntityPageDto = {
  data: Array<IUserReview>;
  meta: IPageMetaDto;
};

export type IUserReviewEntityWithCount = {
  count: Scalars['Int']['output'];
  data: Array<IUserReview>;
};

export type IUserReviewInput = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  details?: InputMaybe<Scalars['JSONObject']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  status: ReviewStatusEnumType;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  user: Scalars['String']['input'];
};

export type IUserSortFields = {
  appointmentCount?: InputMaybe<OrderConstant>;
  balance?: InputMaybe<OrderConstant>;
  companyRole?: InputMaybe<OrderConstant>;
  createdAt?: InputMaybe<OrderConstant>;
  email?: InputMaybe<OrderConstant>;
  firstName?: InputMaybe<OrderConstant>;
  id?: InputMaybe<OrderConstant>;
  lastName?: InputMaybe<OrderConstant>;
  name?: InputMaybe<OrderConstant>;
  paid?: InputMaybe<OrderConstant>;
  role?: InputMaybe<OrderConstant>;
  status?: InputMaybe<OrderConstant>;
  total?: InputMaybe<OrderConstant>;
  updatedAt?: InputMaybe<OrderConstant>;
};

export type IUserToGroup = {
  createdAt: Scalars['DateTime']['output'];
  deletedAt?: Maybe<Scalars['DateTime']['output']>;
  id: Scalars['String']['output'];
  updatedAt?: Maybe<Scalars['DateTime']['output']>;
};

export type IUserToGroupEntityPageDto = {
  data: Array<IUserToGroup>;
  meta: IPageMetaDto;
};

export type IUserToGroupEntityWithCount = {
  count: Scalars['Int']['output'];
  data: Array<IUserToGroup>;
};

export type IUserToGroupInput = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
};

export type IUsersLocations = {
  clientPermission: Scalars['Boolean']['output'];
  createdAt: Scalars['DateTime']['output'];
  deletedAt?: Maybe<Scalars['DateTime']['output']>;
  id: Scalars['String']['output'];
  isEmployee: Scalars['Boolean']['output'];
  isLocationAdmin: Scalars['Boolean']['output'];
  isNone: Scalars['Boolean']['output'];
  location: ILocation;
  manageLocationsPermission: Scalars['Boolean']['output'];
  manageUsersPermission: Scalars['Boolean']['output'];
  updatedAt?: Maybe<Scalars['DateTime']['output']>;
  user?: Maybe<IUser>;
};

export type IUsersLocationsEntityPageDto = {
  data: Array<IUsersLocations>;
  meta: IPageMetaDto;
};

export type IUsersLocationsEntityWithCount = {
  count: Scalars['Int']['output'];
  data: Array<IUsersLocations>;
};

export type IUsersLocationsInput = {
  clientPermission?: InputMaybe<Scalars['Boolean']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  location?: InputMaybe<Scalars['String']['input']>;
  manageLocationsPermission?: InputMaybe<Scalars['Boolean']['input']>;
  manageUsersPermission?: InputMaybe<Scalars['Boolean']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  user?: InputMaybe<Scalars['String']['input']>;
};

export type IWorkday = {
  availability?: Maybe<Scalars['Boolean']['output']>;
  createdAt: Scalars['DateTime']['output'];
  day?: Maybe<DateName>;
  deletedAt?: Maybe<Scalars['DateTime']['output']>;
  id: Scalars['String']['output'];
  updatedAt?: Maybe<Scalars['DateTime']['output']>;
  worktimes?: Maybe<Array<IWorktime>>;
};

export type IWorkdayEntityPageDto = {
  data: Array<IWorkday>;
  meta: IPageMetaDto;
};

export type IWorkdayEntityWithCount = {
  count: Scalars['Int']['output'];
  data: Array<IWorkday>;
};

export type IWorkdayInput = {
  availability?: InputMaybe<Scalars['Boolean']['input']>;
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  day?: InputMaybe<DateName>;
  id?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  user?: InputMaybe<Scalars['String']['input']>;
};

export type IWorktime = {
  createdAt: Scalars['DateTime']['output'];
  deletedAt?: Maybe<Scalars['DateTime']['output']>;
  from?: Maybe<Scalars['String']['output']>;
  id: Scalars['String']['output'];
  to?: Maybe<Scalars['String']['output']>;
  updatedAt?: Maybe<Scalars['DateTime']['output']>;
};

export type IWorktimeEntityPageDto = {
  data: Array<IWorktime>;
  meta: IPageMetaDto;
};

export type IWorktimeEntityWithCount = {
  count: Scalars['Int']['output'];
  data: Array<IWorktime>;
};

export type IWorktimeInput = {
  createdAt?: InputMaybe<Scalars['DateTime']['input']>;
  from?: InputMaybe<Scalars['String']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  to?: InputMaybe<Scalars['String']['input']>;
  updatedAt?: InputMaybe<Scalars['DateTime']['input']>;
  workday?: InputMaybe<Scalars['String']['input']>;
};

export type IAppointmentShippingFragment = { autoGenShippingLabel: boolean; shippingOptions?: { [key: string]: any } };

export type IBaseAppointmentFieldsFragment = {
  id: string;
  createdAt: string;
  status: AppointmentStatus;
  type: ScheduledNotaryType;
  date?: string;
  address?: { [key: string]: any };
  duration: number;
  description?: string;
};

export type IAppointmentCollapseFragment = {
  autoGenShippingLabel: boolean;
  documentStatus?: AppointmentDocumentStatus;
  autoAssignStatus?: AutoAssignStatus;
  id: string;
  createdAt: string;
  status: AppointmentStatus;
  type: ScheduledNotaryType;
  date?: string;
  address?: { [key: string]: any };
  duration: number;
  description?: string;
  labelFiles?: Array<{
    id: string;
    type?: string;
    details?: any;
    name?: string;
    path?: string;
    extension?: string;
    size?: number;
    createdAt: string;
  }>;
  scannedFiles?: Array<{
    id: string;
    type?: string;
    details?: any;
    name?: string;
    path?: string;
    extension?: string;
    size?: number;
    createdAt: string;
  }>;
  files?: Array<{
    id: string;
    type?: string;
    details?: any;
    name?: string;
    path?: string;
    extension?: string;
    size?: number;
    createdAt: string;
  }>;
  assignedSignatories?: Array<{ id: string; email: string; createdAt: string; firstName?: string; lastName?: string }>;
  mainPrice?: {
    id: string;
    notaryFeePercentage?: number;
    notaryInPersonOffer?: number;
    notaryRONOffer?: number;
    systemInPersonFee?: number;
    systemRONFee?: number;
  };
  price: {
    id: string;
    notaryFeePercentage?: number;
    notaryInPersonOffer?: number;
    notaryRONOffer?: number;
    systemInPersonFee?: number;
    systemRONFee?: number;
  };
  notary?: {
    docShippingAddress?: { [key: string]: any };
    paymentAddress?: { [key: string]: any };
    rating: number;
    id: string;
    email: string;
    createdAt: string;
    address1?: string;
    address2?: string;
    city?: string;
    zip?: string;
    state?: string;
    firstName?: string;
    lastName?: string;
    avatar?: { id: string; createdAt: string; thumbnailPipeFrom?: string; pipeFrom?: string };
    contacts?: Array<{ id: string; createdAt: string; number?: string; numberType?: NumberType; type?: string }>;
    documents?: Array<{
      id: string;
      type?: DocumentType;
      createdAt: string;
      details?: any;
      subType?: DocumentSubType;
      files?: Array<{
        id: string;
        type?: string;
        details?: any;
        name?: string;
        path?: string;
        extension?: string;
        size?: number;
        createdAt: string;
        pipeFrom?: string;
        thumbnailPipeFrom?: string;
      }>;
    }>;
  };
  ratings?: Array<{
    id: string;
    createdAt: string;
    rating: number;
    review?: string;
    ratedUser: { id: string; email: string; createdAt: string; firstName?: string; lastName?: string };
    raterUser: { id: string; email: string; createdAt: string; firstName?: string; lastName?: string };
  }>;
};

export type IBaseAssignmentFieldsFragment = { id: string; createdAt: string; status: AssignmentStatus };

export type IAvatarFragment = { id: string; createdAt: string; thumbnailPipeFrom?: string; pipeFrom?: string };

export type IPaginationFragment = { hasPreviousPage: boolean; hasNextPage: boolean };

export type ICountFragment = { itemCount: number; pageCount: number };

export type IMetaFragment = {
  page: number;
  take: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
  itemCount: number;
  pageCount: number;
};

export type IContactFragment = {
  id: string;
  createdAt: string;
  number?: string;
  numberType?: NumberType;
  type?: string;
};

export type IBaseDocumentFieldsFragment = {
  id: string;
  type?: DocumentType;
  createdAt: string;
  details?: any;
  subType?: DocumentSubType;
};

export type IPipeFromFragment = { pipeFrom?: string; thumbnailPipeFrom?: string };

export type IBaseFileFieldsFragment = {
  id: string;
  type?: string;
  details?: any;
  name?: string;
  path?: string;
  extension?: string;
  size?: number;
  createdAt: string;
};

export type IBaseLocationFieldsFragment = {
  id: string;
  createdAt: string;
  name?: string;
  address?: { [key: string]: any };
};

export type IBaseNegotiationFieldsFragment = {
  id: string;
  createdAt: string;
  status?: NegotiationStatus;
  desiredPrice?: number;
  message?: string;
};

export type INotaryOfferFragment = { notaryInPersonOffer?: number; notaryRONOffer?: number };

export type ISystemFeeFragment = { systemInPersonFee?: number; systemRONFee?: number };

export type IPriceFragment = {
  id: string;
  notaryFeePercentage?: number;
  notaryInPersonOffer?: number;
  notaryRONOffer?: number;
  systemInPersonFee?: number;
  systemRONFee?: number;
};

export type IPriceFieldsFragment = { priceInPerson?: number; priceRON?: number };

export type IClientFeeFragment = { clientInPersonFee?: number; clientRONFee?: number };

export type INotaryGetFragment = { notaryGetInPerson?: number; notaryGetRON?: number };

export type IBasePriceSettingFieldsFragment = { id: string; createdAt: string };

export type IBaseServiceTypeFieldsFragment = { id: string; name?: string; createdAt: string };

export type ITransactionFeeFragment = { clientFee: number; notaryGet: number };

export type IReturnShippingFragment = {
  returnShippingAddress?: { [key: string]: any };
  returnShippingNumber?: string;
  returnShippingAccount?: { [key: string]: any };
};

export type IBaseTransactionFieldsFragment = {
  id: string;
  createdAt: string;
  status: TransactionStatusEnum;
  reference: string;
  description: string;
};

export type IBaseTransactionTypeFieldsFragment = {
  id: string;
  createdAt: string;
  description?: string;
  name?: string;
  configs?: { [key: string]: any };
};

export type ITransactionTypeByClientCompanyFragment = {
  id: string;
  createdAt: string;
  description?: string;
  name?: string;
  configs?: { [key: string]: any };
  defaultPrice: { clientInPersonFee?: number; clientRONFee?: number };
};

export type IBaseClientFieldsFragment = {
  id: string;
  email: string;
  createdAt: string;
  firstName?: string;
  lastName?: string;
};

export type IFullNameFragment = { firstName?: string; lastName?: string };

export type IAddressFragment = { address1?: string; address2?: string; city?: string; zip?: string; state?: string };

export type IBaseUserFieldsFragment = {
  id: string;
  email: string;
  createdAt: string;
  firstName?: string;
  lastName?: string;
};

export type IPaymentFragment = { paymentDetail?: string; paymentAddress?: { [key: string]: any } };

export type IBaseNotaryFieldsFragment = {
  maximumDistance?: number;
  isVerified: boolean;
  ableScanDoc: boolean;
  id: string;
  email: string;
  createdAt: string;
  firstName?: string;
  lastName?: string;
};

export type IBaseSignatoryFieldsFragment = {
  id: string;
  email: string;
  createdAt: string;
  firstName?: string;
  lastName?: string;
};

export type IRatingFieldsFragment = { rating: number; review?: string };

export type ICommonUserRatingFragment = {
  id: string;
  createdAt: string;
  rating: number;
  review?: string;
  ratedUser: { id: string; email: string; createdAt: string; firstName?: string; lastName?: string };
  raterUser: { id: string; email: string; createdAt: string; firstName?: string; lastName?: string };
};

export type IBaseWorkdaysFieldsFragment = { id: string; createdAt: string; day?: DateName; availability?: boolean };

export type IWorkdayFragment = {
  id: string;
  createdAt: string;
  day?: DateName;
  availability?: boolean;
  worktimes?: Array<{ id: string; createdAt: string; from?: string; to?: string }>;
};

export type IBaseWorkTimeFieldsFragment = { id: string; createdAt: string; from?: string; to?: string };

export type ICreateAppointmentMutationVariables = Exact<{
  input: ICreateAppointmentInput;
}>;

export type ICreateAppointmentMutation = { createAppointment?: { id: string } };

export type IUpdateTransactionAppointmentMutationVariables = Exact<{
  updatedDoc: IAppointmentInput;
  filter: IAppointmentInput;
}>;

export type IUpdateTransactionAppointmentMutation = {
  updateAppointmentEntity: {
    autoGenShippingLabel: boolean;
    documentStatus?: AppointmentDocumentStatus;
    autoAssignStatus?: AutoAssignStatus;
    id: string;
    createdAt: string;
    status: AppointmentStatus;
    type: ScheduledNotaryType;
    date?: string;
    address?: { [key: string]: any };
    duration: number;
    description?: string;
    labelFiles?: Array<{
      id: string;
      type?: string;
      details?: any;
      name?: string;
      path?: string;
      extension?: string;
      size?: number;
      createdAt: string;
    }>;
    scannedFiles?: Array<{
      id: string;
      type?: string;
      details?: any;
      name?: string;
      path?: string;
      extension?: string;
      size?: number;
      createdAt: string;
    }>;
    files?: Array<{
      id: string;
      type?: string;
      details?: any;
      name?: string;
      path?: string;
      extension?: string;
      size?: number;
      createdAt: string;
    }>;
    assignedSignatories?: Array<{
      id: string;
      email: string;
      createdAt: string;
      firstName?: string;
      lastName?: string;
    }>;
    mainPrice?: {
      id: string;
      notaryFeePercentage?: number;
      notaryInPersonOffer?: number;
      notaryRONOffer?: number;
      systemInPersonFee?: number;
      systemRONFee?: number;
    };
    price: {
      id: string;
      notaryFeePercentage?: number;
      notaryInPersonOffer?: number;
      notaryRONOffer?: number;
      systemInPersonFee?: number;
      systemRONFee?: number;
    };
    notary?: {
      docShippingAddress?: { [key: string]: any };
      paymentAddress?: { [key: string]: any };
      rating: number;
      id: string;
      email: string;
      createdAt: string;
      address1?: string;
      address2?: string;
      city?: string;
      zip?: string;
      state?: string;
      firstName?: string;
      lastName?: string;
      avatar?: { id: string; createdAt: string; thumbnailPipeFrom?: string; pipeFrom?: string };
      contacts?: Array<{ id: string; createdAt: string; number?: string; numberType?: NumberType; type?: string }>;
      documents?: Array<{
        id: string;
        type?: DocumentType;
        createdAt: string;
        details?: any;
        subType?: DocumentSubType;
        files?: Array<{
          id: string;
          type?: string;
          details?: any;
          name?: string;
          path?: string;
          extension?: string;
          size?: number;
          createdAt: string;
          pipeFrom?: string;
          thumbnailPipeFrom?: string;
        }>;
      }>;
    };
    ratings?: Array<{
      id: string;
      createdAt: string;
      rating: number;
      review?: string;
      ratedUser: { id: string; email: string; createdAt: string; firstName?: string; lastName?: string };
      raterUser: { id: string; email: string; createdAt: string; firstName?: string; lastName?: string };
    }>;
  };
};

export type IUpdateAppointmentMutationVariables = Exact<{
  input: IUpdateAppointmentInput;
}>;

export type IUpdateAppointmentMutation = {
  updateAppointment: {
    autoGenShippingLabel: boolean;
    documentStatus?: AppointmentDocumentStatus;
    autoAssignStatus?: AutoAssignStatus;
    id: string;
    createdAt: string;
    status: AppointmentStatus;
    type: ScheduledNotaryType;
    date?: string;
    address?: { [key: string]: any };
    duration: number;
    description?: string;
    labelFiles?: Array<{
      id: string;
      type?: string;
      details?: any;
      name?: string;
      path?: string;
      extension?: string;
      size?: number;
      createdAt: string;
    }>;
    scannedFiles?: Array<{
      id: string;
      type?: string;
      details?: any;
      name?: string;
      path?: string;
      extension?: string;
      size?: number;
      createdAt: string;
    }>;
    files?: Array<{
      id: string;
      type?: string;
      details?: any;
      name?: string;
      path?: string;
      extension?: string;
      size?: number;
      createdAt: string;
    }>;
    assignedSignatories?: Array<{
      id: string;
      email: string;
      createdAt: string;
      firstName?: string;
      lastName?: string;
    }>;
    mainPrice?: {
      id: string;
      notaryFeePercentage?: number;
      notaryInPersonOffer?: number;
      notaryRONOffer?: number;
      systemInPersonFee?: number;
      systemRONFee?: number;
    };
    price: {
      id: string;
      notaryFeePercentage?: number;
      notaryInPersonOffer?: number;
      notaryRONOffer?: number;
      systemInPersonFee?: number;
      systemRONFee?: number;
    };
    notary?: {
      docShippingAddress?: { [key: string]: any };
      paymentAddress?: { [key: string]: any };
      rating: number;
      id: string;
      email: string;
      createdAt: string;
      address1?: string;
      address2?: string;
      city?: string;
      zip?: string;
      state?: string;
      firstName?: string;
      lastName?: string;
      avatar?: { id: string; createdAt: string; thumbnailPipeFrom?: string; pipeFrom?: string };
      contacts?: Array<{ id: string; createdAt: string; number?: string; numberType?: NumberType; type?: string }>;
      documents?: Array<{
        id: string;
        type?: DocumentType;
        createdAt: string;
        details?: any;
        subType?: DocumentSubType;
        files?: Array<{
          id: string;
          type?: string;
          details?: any;
          name?: string;
          path?: string;
          extension?: string;
          size?: number;
          createdAt: string;
          pipeFrom?: string;
          thumbnailPipeFrom?: string;
        }>;
      }>;
    };
    ratings?: Array<{
      id: string;
      createdAt: string;
      rating: number;
      review?: string;
      ratedUser: { id: string; email: string; createdAt: string; firstName?: string; lastName?: string };
      raterUser: { id: string; email: string; createdAt: string; firstName?: string; lastName?: string };
    }>;
  };
};

export type IDeleteAppointmentMutationVariables = Exact<{
  id: Scalars['String']['input'];
}>;

export type IDeleteAppointmentMutation = { deleteAppointmentEntity: { message?: string } };

export type IDeleteFileMutationVariables = Exact<{
  id: Scalars['String']['input'];
}>;

export type IDeleteFileMutation = { deleteFileEntity: { affected?: number; message?: string } };

export type IAssignSignatoriesToTransactionMutationVariables = Exact<{
  transaction: Scalars['String']['input'];
  signatoryIds: Array<Scalars['String']['input']> | Scalars['String']['input'];
}>;

export type IAssignSignatoriesToTransactionMutation = { assignSignatoriesToTransaction: { id: string } };

export type IUpdateSignatoryMutationVariables = Exact<{
  updatedDoc: IUserInput;
  filter: IUserInput;
}>;

export type IUpdateSignatoryMutation = {
  updateUserEntity: {
    id: string;
    email: string;
    createdAt: string;
    firstName?: string;
    lastName?: string;
    contacts?: Array<{ id: string; createdAt: string; number?: string; numberType?: NumberType; type?: string }>;
  };
};

export type IGetTransactionTableAppointmentsQueryVariables = Exact<{
  transactionId?: InputMaybe<Scalars['String']['input']>;
}>;

export type IGetTransactionTableAppointmentsQuery = {
  findAppointmentEntity: {
    data: Array<{
      type: ScheduledNotaryType;
      id: string;
      createdAt: string;
      status: AppointmentStatus;
      date?: string;
      address?: { [key: string]: any };
      duration: number;
      description?: string;
      notary?: {
        id: string;
        email: string;
        createdAt: string;
        firstName?: string;
        lastName?: string;
        avatar?: { id: string; createdAt: string; thumbnailPipeFrom?: string; pipeFrom?: string };
      };
      assignments?: Array<{ id: string; createdAt: string; status: AssignmentStatus }>;
      assignedSignatories?: Array<{
        id: string;
        email: string;
        createdAt: string;
        firstName?: string;
        lastName?: string;
      }>;
    }>;
    meta: {
      page: number;
      take: number;
      hasPreviousPage: boolean;
      hasNextPage: boolean;
      itemCount: number;
      pageCount: number;
    };
  };
};

export type IGetNotaryModalAppointmentQueryVariables = Exact<{
  appointmentId?: InputMaybe<Scalars['String']['input']>;
}>;

export type IGetNotaryModalAppointmentQuery = {
  findOneAppointmentEntity: {
    id: string;
    status: AppointmentStatus;
    address?: { [key: string]: any };
    assignments?: Array<{ id: string; status: AssignmentStatus; createdAt: string; notary?: { id: string } }>;
    price: {
      notaryFeePercentage?: number;
      notaryInPersonOffer?: number;
      notaryRONOffer?: number;
      systemInPersonFee?: number;
      systemRONFee?: number;
    };
    transaction?: { requiredScanDoc: boolean; id: string };
  };
};

export type IGetUnreadMessagesCountQueryVariables = Exact<{ [key: string]: never }>;

export type IGetUnreadMessagesCountQuery = {
  getUnreadMessagesCount: Array<{ chatRoomId: string; unreadCount: number }>;
};

export type IGetFormServiceTypesQueryVariables = Exact<{
  companyId?: InputMaybe<Scalars['String']['input']>;
}>;

export type IGetFormServiceTypesQuery = {
  findServiceTypeByClientCompany: {
    data: Array<{
      id: string;
      name?: string;
      transactionTypesByClientCompany: Array<{
        id: string;
        name?: string;
        defaultPrice: {
          notaryGetInPerson?: number;
          notaryFeePercentage?: number;
          notaryGetRON?: number;
          clientInPersonFee?: number;
          clientRONFee?: number;
        };
      }>;
    }>;
  };
};

export type IGetTransactionsQueryVariables = Exact<{
  pagination?: InputMaybe<IPageOptionsDto>;
  order?: InputMaybe<ITransactionSortFields>;
  query?: InputMaybe<Scalars['String']['input']>;
  withoutNotary?: InputMaybe<Scalars['Boolean']['input']>;
  locationIds?: InputMaybe<Array<Scalars['String']['input']> | Scalars['String']['input']>;
  onlyMine?: InputMaybe<Scalars['Boolean']['input']>;
}>;

export type IGetTransactionsQuery = {
  getTransactions: {
    data: Array<{
      clientFee: number;
      reference: string;
      appointmentCount: number;
      id: string;
      createdAt: string;
      status: TransactionStatusEnum;
      description: string;
      createdBy: { id: string; email: string; createdAt: string; firstName?: string; lastName?: string };
      assigners: Array<{
        id: string;
        email: string;
        createdAt: string;
        firstName?: string;
        lastName?: string;
        avatar?: { id: string; createdAt: string; thumbnailPipeFrom?: string; pipeFrom?: string };
      }>;
    }>;
    meta: {
      page: number;
      take: number;
      hasPreviousPage: boolean;
      hasNextPage: boolean;
      itemCount: number;
      pageCount: number;
    };
  };
};

export type IGetDetailTransactionQueryVariables = Exact<{
  id: Scalars['String']['input'];
}>;

export type IGetDetailTransactionQuery = {
  getOneTransaction: {
    requiredScanDoc: boolean;
    isPaid?: boolean;
    returnShippingAddress?: { [key: string]: any };
    id: string;
    createdAt: string;
    status: TransactionStatusEnum;
    reference: string;
    description: string;
    clientFee: number;
    notaryGet: number;
    documents: Array<{
      id: string;
      type?: DocumentType;
      createdAt: string;
      details?: any;
      subType?: DocumentSubType;
      files?: Array<{
        id: string;
        type?: string;
        details?: any;
        name?: string;
        path?: string;
        extension?: string;
        size?: number;
        createdAt: string;
      }>;
    }>;
    transactionType: {
      id: string;
      createdAt: string;
      description?: string;
      name?: string;
      configs?: { [key: string]: any };
    };
    createdBy: { id: string; email: string; createdAt: string; firstName?: string; lastName?: string };
    assigners: Array<{
      id: string;
      email: string;
      createdAt: string;
      firstName?: string;
      lastName?: string;
      avatar?: { id: string; createdAt: string; thumbnailPipeFrom?: string; pipeFrom?: string };
    }>;
    price: { id: string; notaryInPersonOffer?: number; notaryRONOffer?: number };
    location?: { id: string; createdAt: string; name?: string; address?: { [key: string]: any } };
    appointments?: Array<{
      autoGenShippingLabel: boolean;
      documentStatus?: AppointmentDocumentStatus;
      autoAssignStatus?: AutoAssignStatus;
      id: string;
      createdAt: string;
      status: AppointmentStatus;
      type: ScheduledNotaryType;
      date?: string;
      address?: { [key: string]: any };
      duration: number;
      description?: string;
      labelFiles?: Array<{
        id: string;
        type?: string;
        details?: any;
        name?: string;
        path?: string;
        extension?: string;
        size?: number;
        createdAt: string;
      }>;
      scannedFiles?: Array<{
        id: string;
        type?: string;
        details?: any;
        name?: string;
        path?: string;
        extension?: string;
        size?: number;
        createdAt: string;
      }>;
      files?: Array<{
        id: string;
        type?: string;
        details?: any;
        name?: string;
        path?: string;
        extension?: string;
        size?: number;
        createdAt: string;
      }>;
      assignedSignatories?: Array<{
        id: string;
        email: string;
        createdAt: string;
        firstName?: string;
        lastName?: string;
      }>;
      mainPrice?: {
        id: string;
        notaryFeePercentage?: number;
        notaryInPersonOffer?: number;
        notaryRONOffer?: number;
        systemInPersonFee?: number;
        systemRONFee?: number;
      };
      price: {
        id: string;
        notaryFeePercentage?: number;
        notaryInPersonOffer?: number;
        notaryRONOffer?: number;
        systemInPersonFee?: number;
        systemRONFee?: number;
      };
      notary?: {
        docShippingAddress?: { [key: string]: any };
        paymentAddress?: { [key: string]: any };
        rating: number;
        id: string;
        email: string;
        createdAt: string;
        address1?: string;
        address2?: string;
        city?: string;
        zip?: string;
        state?: string;
        firstName?: string;
        lastName?: string;
        avatar?: { id: string; createdAt: string; thumbnailPipeFrom?: string; pipeFrom?: string };
        contacts?: Array<{ id: string; createdAt: string; number?: string; numberType?: NumberType; type?: string }>;
        documents?: Array<{
          id: string;
          type?: DocumentType;
          createdAt: string;
          details?: any;
          subType?: DocumentSubType;
          files?: Array<{
            id: string;
            type?: string;
            details?: any;
            name?: string;
            path?: string;
            extension?: string;
            size?: number;
            createdAt: string;
            pipeFrom?: string;
            thumbnailPipeFrom?: string;
          }>;
        }>;
      };
      ratings?: Array<{
        id: string;
        createdAt: string;
        rating: number;
        review?: string;
        ratedUser: { id: string; email: string; createdAt: string; firstName?: string; lastName?: string };
        raterUser: { id: string; email: string; createdAt: string; firstName?: string; lastName?: string };
      }>;
    }>;
    signatories: Array<{
      id: string;
      email: string;
      createdAt: string;
      firstName?: string;
      lastName?: string;
      avatar?: { id: string; createdAt: string; thumbnailPipeFrom?: string; pipeFrom?: string };
      contacts?: Array<{ id: string; createdAt: string; number?: string; numberType?: NumberType; type?: string }>;
    }>;
    assignedAppointmentSignatories: Array<{
      id: string;
      email: string;
      createdAt: string;
      firstName?: string;
      lastName?: string;
    }>;
  };
};

export type IGetClientForTransactionDetailPageQueryVariables = Exact<{
  id?: InputMaybe<Scalars['String']['input']>;
  companyId?: InputMaybe<Scalars['String']['input']>;
}>;

export type IGetClientForTransactionDetailPageQuery = {
  findOneUserEntity: {
    id: string;
    usersLocations?: Array<{
      location: { id: string; createdAt: string; name?: string; address?: { [key: string]: any } };
    }>;
    company?: {
      serviceTypes: Array<{
        description?: string;
        id: string;
        name?: string;
        createdAt: string;
        transactionTypesByClientCompany: Array<{
          id: string;
          createdAt: string;
          description?: string;
          name?: string;
          configs?: { [key: string]: any };
          defaultPrice: { clientInPersonFee?: number; clientRONFee?: number };
        }>;
      }>;
    };
  };
};

export type IGetClientForTransactionsPageQueryVariables = Exact<{
  id?: InputMaybe<Scalars['String']['input']>;
}>;

export type IGetClientForTransactionsPageQuery = {
  findOneUserEntity: {
    id: string;
    role: RoleType;
    companyRole?: CompanyRoleType;
    mainLocation?: { id: string };
    usersLocations?: Array<{ id: string; location: { id: string; name?: string } }>;
  };
};

export const AppointmentShippingFragmentDoc = gql`
  fragment AppointmentShipping on Appointment {
    autoGenShippingLabel
    shippingOptions
  }
`;
export const BaseAppointmentFieldsFragmentDoc = gql`
  fragment BaseAppointmentFields on Appointment {
    id
    createdAt
    status
    type
    date
    address
    duration
    description
  }
`;
export const BaseFileFieldsFragmentDoc = gql`
  fragment BaseFileFields on File {
    id
    type
    details
    name
    path
    extension
    size
    createdAt
  }
`;
export const FullNameFragmentDoc = gql`
  fragment FullName on User {
    firstName
    lastName
  }
`;
export const BaseUserFieldsFragmentDoc = gql`
  fragment BaseUserFields on User {
    id
    email
    createdAt
    ...FullName
  }
  ${FullNameFragmentDoc}
`;
export const BaseSignatoryFieldsFragmentDoc = gql`
  fragment BaseSignatoryFields on User {
    ...BaseUserFields
  }
  ${BaseUserFieldsFragmentDoc}
`;
export const NotaryOfferFragmentDoc = gql`
  fragment NotaryOffer on Price {
    notaryInPersonOffer
    notaryRONOffer
  }
`;
export const SystemFeeFragmentDoc = gql`
  fragment SystemFee on Price {
    systemInPersonFee
    systemRONFee
  }
`;
export const PriceFragmentDoc = gql`
  fragment Price on Price {
    id
    ...NotaryOffer
    ...SystemFee
    notaryFeePercentage
  }
  ${NotaryOfferFragmentDoc}
  ${SystemFeeFragmentDoc}
`;
export const AddressFragmentDoc = gql`
  fragment Address on User {
    address1
    address2
    city
    zip
    state
  }
`;
export const AvatarFragmentDoc = gql`
  fragment Avatar on File {
    id
    createdAt
    thumbnailPipeFrom
    pipeFrom
  }
`;
export const ContactFragmentDoc = gql`
  fragment Contact on Contact {
    id
    createdAt
    number
    numberType
    type
  }
`;
export const BaseDocumentFieldsFragmentDoc = gql`
  fragment BaseDocumentFields on Document {
    id
    type
    createdAt
    details
    subType
  }
`;
export const PipeFromFragmentDoc = gql`
  fragment PipeFrom on File {
    pipeFrom
    thumbnailPipeFrom
  }
`;
export const CommonUserRatingFragmentDoc = gql`
  fragment CommonUserRating on UserRating {
    id
    createdAt
    rating
    review
    ratedUser {
      ...BaseUserFields
    }
    raterUser {
      ...BaseUserFields
    }
  }
  ${BaseUserFieldsFragmentDoc}
`;
export const AppointmentCollapseFragmentDoc = gql`
  fragment AppointmentCollapse on Appointment {
    ...BaseAppointmentFields
    autoGenShippingLabel
    documentStatus
    autoAssignStatus
    labelFiles {
      ...BaseFileFields
    }
    scannedFiles {
      ...BaseFileFields
    }
    files {
      ...BaseFileFields
    }
    assignedSignatories {
      ...BaseSignatoryFields
    }
    mainPrice {
      ...Price
    }
    price {
      ...Price
    }
    notary {
      ...BaseUserFields
      ...Address
      ...FullName
      docShippingAddress
      paymentAddress
      rating
      avatar {
        ...Avatar
      }
      contacts {
        ...Contact
      }
      documents {
        ...BaseDocumentFields
        files {
          ...BaseFileFields
          ...PipeFrom
        }
      }
    }
    ratings {
      ...CommonUserRating
    }
  }
  ${BaseAppointmentFieldsFragmentDoc}
  ${BaseFileFieldsFragmentDoc}
  ${BaseSignatoryFieldsFragmentDoc}
  ${PriceFragmentDoc}
  ${BaseUserFieldsFragmentDoc}
  ${AddressFragmentDoc}
  ${FullNameFragmentDoc}
  ${AvatarFragmentDoc}
  ${ContactFragmentDoc}
  ${BaseDocumentFieldsFragmentDoc}
  ${PipeFromFragmentDoc}
  ${CommonUserRatingFragmentDoc}
`;
export const BaseAssignmentFieldsFragmentDoc = gql`
  fragment BaseAssignmentFields on Assignment {
    id
    createdAt
    status
  }
`;
export const PaginationFragmentDoc = gql`
  fragment Pagination on PageMetaDto {
    hasPreviousPage
    hasNextPage
  }
`;
export const CountFragmentDoc = gql`
  fragment Count on PageMetaDto {
    itemCount
    pageCount
  }
`;
export const MetaFragmentDoc = gql`
  fragment Meta on PageMetaDto {
    page
    take
    ...Pagination
    ...Count
  }
  ${PaginationFragmentDoc}
  ${CountFragmentDoc}
`;
export const BaseLocationFieldsFragmentDoc = gql`
  fragment BaseLocationFields on Location {
    id
    createdAt
    name
    address
  }
`;
export const BaseNegotiationFieldsFragmentDoc = gql`
  fragment BaseNegotiationFields on Negotiation {
    id
    createdAt
    status
    desiredPrice
    message
  }
`;
export const PriceFieldsFragmentDoc = gql`
  fragment PriceFields on PriceSetting {
    priceInPerson
    priceRON
  }
`;
export const NotaryGetFragmentDoc = gql`
  fragment NotaryGet on PriceSetting {
    notaryGetInPerson
    notaryGetRON
  }
`;
export const BasePriceSettingFieldsFragmentDoc = gql`
  fragment BasePriceSettingFields on PriceSetting {
    id
    createdAt
  }
`;
export const BaseServiceTypeFieldsFragmentDoc = gql`
  fragment BaseServiceTypeFields on ServiceType {
    id
    name
    createdAt
  }
`;
export const TransactionFeeFragmentDoc = gql`
  fragment TransactionFee on Transaction {
    clientFee
    notaryGet
  }
`;
export const ReturnShippingFragmentDoc = gql`
  fragment ReturnShipping on Transaction {
    returnShippingAddress
    returnShippingNumber
    returnShippingAccount
  }
`;
export const BaseTransactionFieldsFragmentDoc = gql`
  fragment BaseTransactionFields on Transaction {
    id
    createdAt
    status
    reference
    description
  }
`;
export const BaseTransactionTypeFieldsFragmentDoc = gql`
  fragment BaseTransactionTypeFields on TransactionType {
    id
    createdAt
    description
    name
    configs
  }
`;
export const ClientFeeFragmentDoc = gql`
  fragment ClientFee on PriceSetting {
    clientInPersonFee
    clientRONFee
  }
`;
export const TransactionTypeByClientCompanyFragmentDoc = gql`
  fragment TransactionTypeByClientCompany on TransactionType {
    ...BaseTransactionTypeFields
    defaultPrice {
      ...ClientFee
    }
  }
  ${BaseTransactionTypeFieldsFragmentDoc}
  ${ClientFeeFragmentDoc}
`;
export const BaseClientFieldsFragmentDoc = gql`
  fragment BaseClientFields on User {
    ...BaseUserFields
  }
  ${BaseUserFieldsFragmentDoc}
`;
export const PaymentFragmentDoc = gql`
  fragment Payment on User {
    paymentDetail
    paymentAddress
  }
`;
export const BaseNotaryFieldsFragmentDoc = gql`
  fragment BaseNotaryFields on User {
    ...BaseUserFields
    maximumDistance
    isVerified
    ableScanDoc
  }
  ${BaseUserFieldsFragmentDoc}
`;
export const RatingFieldsFragmentDoc = gql`
  fragment RatingFields on UserRating {
    rating
    review
  }
`;
export const BaseWorkdaysFieldsFragmentDoc = gql`
  fragment BaseWorkdaysFields on Workday {
    id
    createdAt
    day
    availability
  }
`;
export const BaseWorkTimeFieldsFragmentDoc = gql`
  fragment BaseWorkTimeFields on Worktime {
    id
    createdAt
    from
    to
  }
`;
export const WorkdayFragmentDoc = gql`
  fragment Workday on Workday {
    ...BaseWorkdaysFields
    worktimes {
      ...BaseWorkTimeFields
    }
  }
  ${BaseWorkdaysFieldsFragmentDoc}
  ${BaseWorkTimeFieldsFragmentDoc}
`;
export const CreateAppointmentDocument = gql`
  mutation CreateAppointment($input: CreateAppointmentInput!) {
    createAppointment(input: $input) {
      id
    }
  }
`;
export type ICreateAppointmentMutationFn = Apollo.MutationFunction<
  ICreateAppointmentMutation,
  ICreateAppointmentMutationVariables
>;

/**
 * __useCreateAppointmentMutation__
 *
 * To run a mutation, you first call `useCreateAppointmentMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateAppointmentMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createAppointmentMutation, { data, loading, error }] = useCreateAppointmentMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useCreateAppointmentMutation(
  baseOptions?: Apollo.MutationHookOptions<ICreateAppointmentMutation, ICreateAppointmentMutationVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions };
  return Apollo.useMutation<ICreateAppointmentMutation, ICreateAppointmentMutationVariables>(
    CreateAppointmentDocument,
    options,
  );
}
export type CreateAppointmentMutationHookResult = ReturnType<typeof useCreateAppointmentMutation>;
export type CreateAppointmentMutationResult = Apollo.MutationResult<ICreateAppointmentMutation>;
export type CreateAppointmentMutationOptions = Apollo.BaseMutationOptions<
  ICreateAppointmentMutation,
  ICreateAppointmentMutationVariables
>;
export const UpdateTransactionAppointmentDocument = gql`
  mutation updateTransactionAppointment($updatedDoc: AppointmentInput!, $filter: AppointmentInput!) {
    updateAppointmentEntity(updatedDoc: $updatedDoc, filter: $filter) {
      ...AppointmentCollapse
    }
  }
  ${AppointmentCollapseFragmentDoc}
`;
export type IUpdateTransactionAppointmentMutationFn = Apollo.MutationFunction<
  IUpdateTransactionAppointmentMutation,
  IUpdateTransactionAppointmentMutationVariables
>;

/**
 * __useUpdateTransactionAppointmentMutation__
 *
 * To run a mutation, you first call `useUpdateTransactionAppointmentMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateTransactionAppointmentMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateTransactionAppointmentMutation, { data, loading, error }] = useUpdateTransactionAppointmentMutation({
 *   variables: {
 *      updatedDoc: // value for 'updatedDoc'
 *      filter: // value for 'filter'
 *   },
 * });
 */
export function useUpdateTransactionAppointmentMutation(
  baseOptions?: Apollo.MutationHookOptions<
    IUpdateTransactionAppointmentMutation,
    IUpdateTransactionAppointmentMutationVariables
  >,
) {
  const options = { ...defaultOptions, ...baseOptions };
  return Apollo.useMutation<IUpdateTransactionAppointmentMutation, IUpdateTransactionAppointmentMutationVariables>(
    UpdateTransactionAppointmentDocument,
    options,
  );
}
export type UpdateTransactionAppointmentMutationHookResult = ReturnType<typeof useUpdateTransactionAppointmentMutation>;
export type UpdateTransactionAppointmentMutationResult = Apollo.MutationResult<IUpdateTransactionAppointmentMutation>;
export type UpdateTransactionAppointmentMutationOptions = Apollo.BaseMutationOptions<
  IUpdateTransactionAppointmentMutation,
  IUpdateTransactionAppointmentMutationVariables
>;
export const UpdateAppointmentDocument = gql`
  mutation UpdateAppointment($input: UpdateAppointmentInput!) {
    updateAppointment(input: $input) {
      ...AppointmentCollapse
    }
  }
  ${AppointmentCollapseFragmentDoc}
`;
export type IUpdateAppointmentMutationFn = Apollo.MutationFunction<
  IUpdateAppointmentMutation,
  IUpdateAppointmentMutationVariables
>;

/**
 * __useUpdateAppointmentMutation__
 *
 * To run a mutation, you first call `useUpdateAppointmentMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateAppointmentMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateAppointmentMutation, { data, loading, error }] = useUpdateAppointmentMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useUpdateAppointmentMutation(
  baseOptions?: Apollo.MutationHookOptions<IUpdateAppointmentMutation, IUpdateAppointmentMutationVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions };
  return Apollo.useMutation<IUpdateAppointmentMutation, IUpdateAppointmentMutationVariables>(
    UpdateAppointmentDocument,
    options,
  );
}
export type UpdateAppointmentMutationHookResult = ReturnType<typeof useUpdateAppointmentMutation>;
export type UpdateAppointmentMutationResult = Apollo.MutationResult<IUpdateAppointmentMutation>;
export type UpdateAppointmentMutationOptions = Apollo.BaseMutationOptions<
  IUpdateAppointmentMutation,
  IUpdateAppointmentMutationVariables
>;
export const DeleteAppointmentDocument = gql`
  mutation deleteAppointment($id: String!) {
    deleteAppointmentEntity(id: $id) {
      message
    }
  }
`;
export type IDeleteAppointmentMutationFn = Apollo.MutationFunction<
  IDeleteAppointmentMutation,
  IDeleteAppointmentMutationVariables
>;

/**
 * __useDeleteAppointmentMutation__
 *
 * To run a mutation, you first call `useDeleteAppointmentMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useDeleteAppointmentMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [deleteAppointmentMutation, { data, loading, error }] = useDeleteAppointmentMutation({
 *   variables: {
 *      id: // value for 'id'
 *   },
 * });
 */
export function useDeleteAppointmentMutation(
  baseOptions?: Apollo.MutationHookOptions<IDeleteAppointmentMutation, IDeleteAppointmentMutationVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions };
  return Apollo.useMutation<IDeleteAppointmentMutation, IDeleteAppointmentMutationVariables>(
    DeleteAppointmentDocument,
    options,
  );
}
export type DeleteAppointmentMutationHookResult = ReturnType<typeof useDeleteAppointmentMutation>;
export type DeleteAppointmentMutationResult = Apollo.MutationResult<IDeleteAppointmentMutation>;
export type DeleteAppointmentMutationOptions = Apollo.BaseMutationOptions<
  IDeleteAppointmentMutation,
  IDeleteAppointmentMutationVariables
>;
export const DeleteFileDocument = gql`
  mutation deleteFile($id: String!) {
    deleteFileEntity(id: $id) {
      affected
      message
    }
  }
`;
export type IDeleteFileMutationFn = Apollo.MutationFunction<IDeleteFileMutation, IDeleteFileMutationVariables>;

/**
 * __useDeleteFileMutation__
 *
 * To run a mutation, you first call `useDeleteFileMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useDeleteFileMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [deleteFileMutation, { data, loading, error }] = useDeleteFileMutation({
 *   variables: {
 *      id: // value for 'id'
 *   },
 * });
 */
export function useDeleteFileMutation(
  baseOptions?: Apollo.MutationHookOptions<IDeleteFileMutation, IDeleteFileMutationVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions };
  return Apollo.useMutation<IDeleteFileMutation, IDeleteFileMutationVariables>(DeleteFileDocument, options);
}
export type DeleteFileMutationHookResult = ReturnType<typeof useDeleteFileMutation>;
export type DeleteFileMutationResult = Apollo.MutationResult<IDeleteFileMutation>;
export type DeleteFileMutationOptions = Apollo.BaseMutationOptions<IDeleteFileMutation, IDeleteFileMutationVariables>;
export const AssignSignatoriesToTransactionDocument = gql`
  mutation assignSignatoriesToTransaction($transaction: String!, $signatoryIds: [String!]!) {
    assignSignatoriesToTransaction(transaction: $transaction, signatoryIds: $signatoryIds) {
      id
    }
  }
`;
export type IAssignSignatoriesToTransactionMutationFn = Apollo.MutationFunction<
  IAssignSignatoriesToTransactionMutation,
  IAssignSignatoriesToTransactionMutationVariables
>;

/**
 * __useAssignSignatoriesToTransactionMutation__
 *
 * To run a mutation, you first call `useAssignSignatoriesToTransactionMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useAssignSignatoriesToTransactionMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [assignSignatoriesToTransactionMutation, { data, loading, error }] = useAssignSignatoriesToTransactionMutation({
 *   variables: {
 *      transaction: // value for 'transaction'
 *      signatoryIds: // value for 'signatoryIds'
 *   },
 * });
 */
export function useAssignSignatoriesToTransactionMutation(
  baseOptions?: Apollo.MutationHookOptions<
    IAssignSignatoriesToTransactionMutation,
    IAssignSignatoriesToTransactionMutationVariables
  >,
) {
  const options = { ...defaultOptions, ...baseOptions };
  return Apollo.useMutation<IAssignSignatoriesToTransactionMutation, IAssignSignatoriesToTransactionMutationVariables>(
    AssignSignatoriesToTransactionDocument,
    options,
  );
}
export type AssignSignatoriesToTransactionMutationHookResult = ReturnType<
  typeof useAssignSignatoriesToTransactionMutation
>;
export type AssignSignatoriesToTransactionMutationResult =
  Apollo.MutationResult<IAssignSignatoriesToTransactionMutation>;
export type AssignSignatoriesToTransactionMutationOptions = Apollo.BaseMutationOptions<
  IAssignSignatoriesToTransactionMutation,
  IAssignSignatoriesToTransactionMutationVariables
>;
export const UpdateSignatoryDocument = gql`
  mutation updateSignatory($updatedDoc: UserInput!, $filter: UserInput!) {
    updateUserEntity(updatedDoc: $updatedDoc, filter: $filter) {
      ...BaseUserFields
      contacts {
        ...Contact
      }
    }
  }
  ${BaseUserFieldsFragmentDoc}
  ${ContactFragmentDoc}
`;
export type IUpdateSignatoryMutationFn = Apollo.MutationFunction<
  IUpdateSignatoryMutation,
  IUpdateSignatoryMutationVariables
>;

/**
 * __useUpdateSignatoryMutation__
 *
 * To run a mutation, you first call `useUpdateSignatoryMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateSignatoryMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateSignatoryMutation, { data, loading, error }] = useUpdateSignatoryMutation({
 *   variables: {
 *      updatedDoc: // value for 'updatedDoc'
 *      filter: // value for 'filter'
 *   },
 * });
 */
export function useUpdateSignatoryMutation(
  baseOptions?: Apollo.MutationHookOptions<IUpdateSignatoryMutation, IUpdateSignatoryMutationVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions };
  return Apollo.useMutation<IUpdateSignatoryMutation, IUpdateSignatoryMutationVariables>(
    UpdateSignatoryDocument,
    options,
  );
}
export type UpdateSignatoryMutationHookResult = ReturnType<typeof useUpdateSignatoryMutation>;
export type UpdateSignatoryMutationResult = Apollo.MutationResult<IUpdateSignatoryMutation>;
export type UpdateSignatoryMutationOptions = Apollo.BaseMutationOptions<
  IUpdateSignatoryMutation,
  IUpdateSignatoryMutationVariables
>;
export const GetTransactionTableAppointmentsDocument = gql`
  query getTransactionTableAppointments($transactionId: String) {
    findAppointmentEntity(transaction: $transactionId) {
      data {
        ...BaseAppointmentFields
        type
        notary {
          ...BaseUserFields
          avatar {
            ...Avatar
          }
        }
        assignments {
          ...BaseAssignmentFields
        }
        assignedSignatories {
          ...BaseSignatoryFields
        }
      }
      meta {
        ...Meta
      }
    }
  }
  ${BaseAppointmentFieldsFragmentDoc}
  ${BaseUserFieldsFragmentDoc}
  ${AvatarFragmentDoc}
  ${BaseAssignmentFieldsFragmentDoc}
  ${BaseSignatoryFieldsFragmentDoc}
  ${MetaFragmentDoc}
`;

/**
 * __useGetTransactionTableAppointmentsQuery__
 *
 * To run a query within a React component, call `useGetTransactionTableAppointmentsQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetTransactionTableAppointmentsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetTransactionTableAppointmentsQuery({
 *   variables: {
 *      transactionId: // value for 'transactionId'
 *   },
 * });
 */
export function useGetTransactionTableAppointmentsQuery(
  baseOptions?: Apollo.QueryHookOptions<
    IGetTransactionTableAppointmentsQuery,
    IGetTransactionTableAppointmentsQueryVariables
  >,
) {
  const options = { ...defaultOptions, ...baseOptions };
  return Apollo.useQuery<IGetTransactionTableAppointmentsQuery, IGetTransactionTableAppointmentsQueryVariables>(
    GetTransactionTableAppointmentsDocument,
    options,
  );
}
export function useGetTransactionTableAppointmentsLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<
    IGetTransactionTableAppointmentsQuery,
    IGetTransactionTableAppointmentsQueryVariables
  >,
) {
  const options = { ...defaultOptions, ...baseOptions };
  return Apollo.useLazyQuery<IGetTransactionTableAppointmentsQuery, IGetTransactionTableAppointmentsQueryVariables>(
    GetTransactionTableAppointmentsDocument,
    options,
  );
}
export function useGetTransactionTableAppointmentsSuspenseQuery(
  baseOptions?: Apollo.SuspenseQueryHookOptions<
    IGetTransactionTableAppointmentsQuery,
    IGetTransactionTableAppointmentsQueryVariables
  >,
) {
  const options = { ...defaultOptions, ...baseOptions };
  return Apollo.useSuspenseQuery<IGetTransactionTableAppointmentsQuery, IGetTransactionTableAppointmentsQueryVariables>(
    GetTransactionTableAppointmentsDocument,
    options,
  );
}
export type GetTransactionTableAppointmentsQueryHookResult = ReturnType<typeof useGetTransactionTableAppointmentsQuery>;
export type GetTransactionTableAppointmentsLazyQueryHookResult = ReturnType<
  typeof useGetTransactionTableAppointmentsLazyQuery
>;
export type GetTransactionTableAppointmentsSuspenseQueryHookResult = ReturnType<
  typeof useGetTransactionTableAppointmentsSuspenseQuery
>;
export type GetTransactionTableAppointmentsQueryResult = Apollo.QueryResult<
  IGetTransactionTableAppointmentsQuery,
  IGetTransactionTableAppointmentsQueryVariables
>;
export const GetNotaryModalAppointmentDocument = gql`
  query getNotaryModalAppointment($appointmentId: String) {
    findOneAppointmentEntity(id: $appointmentId) {
      id
      status
      assignments {
        id
        status
        notary {
          id
        }
        createdAt
      }
      price {
        notaryFeePercentage
        notaryInPersonOffer
        notaryRONOffer
        systemInPersonFee
        systemRONFee
      }
      address
      transaction {
        requiredScanDoc
        id
      }
    }
  }
`;

/**
 * __useGetNotaryModalAppointmentQuery__
 *
 * To run a query within a React component, call `useGetNotaryModalAppointmentQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetNotaryModalAppointmentQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetNotaryModalAppointmentQuery({
 *   variables: {
 *      appointmentId: // value for 'appointmentId'
 *   },
 * });
 */
export function useGetNotaryModalAppointmentQuery(
  baseOptions?: Apollo.QueryHookOptions<IGetNotaryModalAppointmentQuery, IGetNotaryModalAppointmentQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions };
  return Apollo.useQuery<IGetNotaryModalAppointmentQuery, IGetNotaryModalAppointmentQueryVariables>(
    GetNotaryModalAppointmentDocument,
    options,
  );
}
export function useGetNotaryModalAppointmentLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<IGetNotaryModalAppointmentQuery, IGetNotaryModalAppointmentQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions };
  return Apollo.useLazyQuery<IGetNotaryModalAppointmentQuery, IGetNotaryModalAppointmentQueryVariables>(
    GetNotaryModalAppointmentDocument,
    options,
  );
}
export function useGetNotaryModalAppointmentSuspenseQuery(
  baseOptions?: Apollo.SuspenseQueryHookOptions<
    IGetNotaryModalAppointmentQuery,
    IGetNotaryModalAppointmentQueryVariables
  >,
) {
  const options = { ...defaultOptions, ...baseOptions };
  return Apollo.useSuspenseQuery<IGetNotaryModalAppointmentQuery, IGetNotaryModalAppointmentQueryVariables>(
    GetNotaryModalAppointmentDocument,
    options,
  );
}
export type GetNotaryModalAppointmentQueryHookResult = ReturnType<typeof useGetNotaryModalAppointmentQuery>;
export type GetNotaryModalAppointmentLazyQueryHookResult = ReturnType<typeof useGetNotaryModalAppointmentLazyQuery>;
export type GetNotaryModalAppointmentSuspenseQueryHookResult = ReturnType<
  typeof useGetNotaryModalAppointmentSuspenseQuery
>;
export type GetNotaryModalAppointmentQueryResult = Apollo.QueryResult<
  IGetNotaryModalAppointmentQuery,
  IGetNotaryModalAppointmentQueryVariables
>;
export const GetUnreadMessagesCountDocument = gql`
  query GetUnreadMessagesCount {
    getUnreadMessagesCount {
      chatRoomId
      unreadCount
    }
  }
`;

/**
 * __useGetUnreadMessagesCountQuery__
 *
 * To run a query within a React component, call `useGetUnreadMessagesCountQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetUnreadMessagesCountQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetUnreadMessagesCountQuery({
 *   variables: {
 *   },
 * });
 */
export function useGetUnreadMessagesCountQuery(
  baseOptions?: Apollo.QueryHookOptions<IGetUnreadMessagesCountQuery, IGetUnreadMessagesCountQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions };
  return Apollo.useQuery<IGetUnreadMessagesCountQuery, IGetUnreadMessagesCountQueryVariables>(
    GetUnreadMessagesCountDocument,
    options,
  );
}
export function useGetUnreadMessagesCountLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<IGetUnreadMessagesCountQuery, IGetUnreadMessagesCountQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions };
  return Apollo.useLazyQuery<IGetUnreadMessagesCountQuery, IGetUnreadMessagesCountQueryVariables>(
    GetUnreadMessagesCountDocument,
    options,
  );
}
export function useGetUnreadMessagesCountSuspenseQuery(
  baseOptions?: Apollo.SuspenseQueryHookOptions<IGetUnreadMessagesCountQuery, IGetUnreadMessagesCountQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions };
  return Apollo.useSuspenseQuery<IGetUnreadMessagesCountQuery, IGetUnreadMessagesCountQueryVariables>(
    GetUnreadMessagesCountDocument,
    options,
  );
}
export type GetUnreadMessagesCountQueryHookResult = ReturnType<typeof useGetUnreadMessagesCountQuery>;
export type GetUnreadMessagesCountLazyQueryHookResult = ReturnType<typeof useGetUnreadMessagesCountLazyQuery>;
export type GetUnreadMessagesCountSuspenseQueryHookResult = ReturnType<typeof useGetUnreadMessagesCountSuspenseQuery>;
export type GetUnreadMessagesCountQueryResult = Apollo.QueryResult<
  IGetUnreadMessagesCountQuery,
  IGetUnreadMessagesCountQueryVariables
>;
export const GetFormServiceTypesDocument = gql`
  query getFormServiceTypes($companyId: String) {
    findServiceTypeByClientCompany(companyId: $companyId) {
      data {
        id
        name
        transactionTypesByClientCompany(companyId: $companyId) {
          id
          name
          defaultPrice {
            notaryGetInPerson
            notaryFeePercentage
            notaryGetRON
            clientInPersonFee
            clientRONFee
          }
        }
      }
    }
  }
`;

/**
 * __useGetFormServiceTypesQuery__
 *
 * To run a query within a React component, call `useGetFormServiceTypesQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetFormServiceTypesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetFormServiceTypesQuery({
 *   variables: {
 *      companyId: // value for 'companyId'
 *   },
 * });
 */
export function useGetFormServiceTypesQuery(
  baseOptions?: Apollo.QueryHookOptions<IGetFormServiceTypesQuery, IGetFormServiceTypesQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions };
  return Apollo.useQuery<IGetFormServiceTypesQuery, IGetFormServiceTypesQueryVariables>(
    GetFormServiceTypesDocument,
    options,
  );
}
export function useGetFormServiceTypesLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<IGetFormServiceTypesQuery, IGetFormServiceTypesQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions };
  return Apollo.useLazyQuery<IGetFormServiceTypesQuery, IGetFormServiceTypesQueryVariables>(
    GetFormServiceTypesDocument,
    options,
  );
}
export function useGetFormServiceTypesSuspenseQuery(
  baseOptions?: Apollo.SuspenseQueryHookOptions<IGetFormServiceTypesQuery, IGetFormServiceTypesQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions };
  return Apollo.useSuspenseQuery<IGetFormServiceTypesQuery, IGetFormServiceTypesQueryVariables>(
    GetFormServiceTypesDocument,
    options,
  );
}
export type GetFormServiceTypesQueryHookResult = ReturnType<typeof useGetFormServiceTypesQuery>;
export type GetFormServiceTypesLazyQueryHookResult = ReturnType<typeof useGetFormServiceTypesLazyQuery>;
export type GetFormServiceTypesSuspenseQueryHookResult = ReturnType<typeof useGetFormServiceTypesSuspenseQuery>;
export type GetFormServiceTypesQueryResult = Apollo.QueryResult<
  IGetFormServiceTypesQuery,
  IGetFormServiceTypesQueryVariables
>;
export const GetTransactionsDocument = gql`
  query getTransactions(
    $pagination: PageOptionsDto
    $order: TransactionSortFields
    $query: String
    $withoutNotary: Boolean
    $locationIds: [String!]
    $onlyMine: Boolean
  ) {
    getTransactions(
      pagination: $pagination
      order: $order
      query: $query
      withoutNotary: $withoutNotary
      locationIds: $locationIds
      onlyMine: $onlyMine
    ) {
      data {
        ...BaseTransactionFields
        clientFee
        reference
        createdBy {
          ...BaseUserFields
        }
        assigners {
          ...BaseUserFields
          avatar {
            ...Avatar
          }
        }
        appointmentCount
      }
      meta {
        ...Meta
      }
    }
  }
  ${BaseTransactionFieldsFragmentDoc}
  ${BaseUserFieldsFragmentDoc}
  ${AvatarFragmentDoc}
  ${MetaFragmentDoc}
`;

/**
 * __useGetTransactionsQuery__
 *
 * To run a query within a React component, call `useGetTransactionsQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetTransactionsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetTransactionsQuery({
 *   variables: {
 *      pagination: // value for 'pagination'
 *      order: // value for 'order'
 *      query: // value for 'query'
 *      withoutNotary: // value for 'withoutNotary'
 *      locationIds: // value for 'locationIds'
 *      onlyMine: // value for 'onlyMine'
 *   },
 * });
 */
export function useGetTransactionsQuery(
  baseOptions?: Apollo.QueryHookOptions<IGetTransactionsQuery, IGetTransactionsQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions };
  return Apollo.useQuery<IGetTransactionsQuery, IGetTransactionsQueryVariables>(GetTransactionsDocument, options);
}
export function useGetTransactionsLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<IGetTransactionsQuery, IGetTransactionsQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions };
  return Apollo.useLazyQuery<IGetTransactionsQuery, IGetTransactionsQueryVariables>(GetTransactionsDocument, options);
}
export function useGetTransactionsSuspenseQuery(
  baseOptions?: Apollo.SuspenseQueryHookOptions<IGetTransactionsQuery, IGetTransactionsQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions };
  return Apollo.useSuspenseQuery<IGetTransactionsQuery, IGetTransactionsQueryVariables>(
    GetTransactionsDocument,
    options,
  );
}
export type GetTransactionsQueryHookResult = ReturnType<typeof useGetTransactionsQuery>;
export type GetTransactionsLazyQueryHookResult = ReturnType<typeof useGetTransactionsLazyQuery>;
export type GetTransactionsSuspenseQueryHookResult = ReturnType<typeof useGetTransactionsSuspenseQuery>;
export type GetTransactionsQueryResult = Apollo.QueryResult<IGetTransactionsQuery, IGetTransactionsQueryVariables>;
export const GetDetailTransactionDocument = gql`
  query getDetailTransaction($id: String!) {
    getOneTransaction(id: $id) {
      ...BaseTransactionFields
      requiredScanDoc
      isPaid
      returnShippingAddress
      ...TransactionFee
      documents {
        ...BaseDocumentFields
        files {
          ...BaseFileFields
        }
      }
      transactionType {
        ...BaseTransactionTypeFields
      }
      createdBy {
        ...BaseUserFields
      }
      assigners {
        ...BaseUserFields
        avatar {
          ...Avatar
        }
      }
      price {
        id
        ...NotaryOffer
      }
      location {
        ...BaseLocationFields
      }
      appointments {
        ...AppointmentCollapse
      }
      signatories {
        ...BaseSignatoryFields
        avatar {
          ...Avatar
        }
        contacts {
          ...Contact
        }
      }
      assignedAppointmentSignatories {
        ...BaseSignatoryFields
      }
    }
  }
  ${BaseTransactionFieldsFragmentDoc}
  ${TransactionFeeFragmentDoc}
  ${BaseDocumentFieldsFragmentDoc}
  ${BaseFileFieldsFragmentDoc}
  ${BaseTransactionTypeFieldsFragmentDoc}
  ${BaseUserFieldsFragmentDoc}
  ${AvatarFragmentDoc}
  ${NotaryOfferFragmentDoc}
  ${BaseLocationFieldsFragmentDoc}
  ${AppointmentCollapseFragmentDoc}
  ${BaseSignatoryFieldsFragmentDoc}
  ${ContactFragmentDoc}
`;

/**
 * __useGetDetailTransactionQuery__
 *
 * To run a query within a React component, call `useGetDetailTransactionQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetDetailTransactionQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetDetailTransactionQuery({
 *   variables: {
 *      id: // value for 'id'
 *   },
 * });
 */
export function useGetDetailTransactionQuery(
  baseOptions: Apollo.QueryHookOptions<IGetDetailTransactionQuery, IGetDetailTransactionQueryVariables> &
    ({ variables: IGetDetailTransactionQueryVariables; skip?: boolean } | { skip: boolean }),
) {
  const options = { ...defaultOptions, ...baseOptions };
  return Apollo.useQuery<IGetDetailTransactionQuery, IGetDetailTransactionQueryVariables>(
    GetDetailTransactionDocument,
    options,
  );
}
export function useGetDetailTransactionLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<IGetDetailTransactionQuery, IGetDetailTransactionQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions };
  return Apollo.useLazyQuery<IGetDetailTransactionQuery, IGetDetailTransactionQueryVariables>(
    GetDetailTransactionDocument,
    options,
  );
}
export function useGetDetailTransactionSuspenseQuery(
  baseOptions?: Apollo.SuspenseQueryHookOptions<IGetDetailTransactionQuery, IGetDetailTransactionQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions };
  return Apollo.useSuspenseQuery<IGetDetailTransactionQuery, IGetDetailTransactionQueryVariables>(
    GetDetailTransactionDocument,
    options,
  );
}
export type GetDetailTransactionQueryHookResult = ReturnType<typeof useGetDetailTransactionQuery>;
export type GetDetailTransactionLazyQueryHookResult = ReturnType<typeof useGetDetailTransactionLazyQuery>;
export type GetDetailTransactionSuspenseQueryHookResult = ReturnType<typeof useGetDetailTransactionSuspenseQuery>;
export type GetDetailTransactionQueryResult = Apollo.QueryResult<
  IGetDetailTransactionQuery,
  IGetDetailTransactionQueryVariables
>;
export const GetClientForTransactionDetailPageDocument = gql`
  query getClientForTransactionDetailPage($id: String, $companyId: String) {
    findOneUserEntity(id: $id) {
      id
      usersLocations {
        location {
          ...BaseLocationFields
        }
      }
      company {
        serviceTypes {
          ...BaseServiceTypeFields
          description
          transactionTypesByClientCompany(companyId: $companyId) {
            ...TransactionTypeByClientCompany
          }
        }
      }
    }
  }
  ${BaseLocationFieldsFragmentDoc}
  ${BaseServiceTypeFieldsFragmentDoc}
  ${TransactionTypeByClientCompanyFragmentDoc}
`;

/**
 * __useGetClientForTransactionDetailPageQuery__
 *
 * To run a query within a React component, call `useGetClientForTransactionDetailPageQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetClientForTransactionDetailPageQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetClientForTransactionDetailPageQuery({
 *   variables: {
 *      id: // value for 'id'
 *      companyId: // value for 'companyId'
 *   },
 * });
 */
export function useGetClientForTransactionDetailPageQuery(
  baseOptions?: Apollo.QueryHookOptions<
    IGetClientForTransactionDetailPageQuery,
    IGetClientForTransactionDetailPageQueryVariables
  >,
) {
  const options = { ...defaultOptions, ...baseOptions };
  return Apollo.useQuery<IGetClientForTransactionDetailPageQuery, IGetClientForTransactionDetailPageQueryVariables>(
    GetClientForTransactionDetailPageDocument,
    options,
  );
}
export function useGetClientForTransactionDetailPageLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<
    IGetClientForTransactionDetailPageQuery,
    IGetClientForTransactionDetailPageQueryVariables
  >,
) {
  const options = { ...defaultOptions, ...baseOptions };
  return Apollo.useLazyQuery<IGetClientForTransactionDetailPageQuery, IGetClientForTransactionDetailPageQueryVariables>(
    GetClientForTransactionDetailPageDocument,
    options,
  );
}
export function useGetClientForTransactionDetailPageSuspenseQuery(
  baseOptions?: Apollo.SuspenseQueryHookOptions<
    IGetClientForTransactionDetailPageQuery,
    IGetClientForTransactionDetailPageQueryVariables
  >,
) {
  const options = { ...defaultOptions, ...baseOptions };
  return Apollo.useSuspenseQuery<
    IGetClientForTransactionDetailPageQuery,
    IGetClientForTransactionDetailPageQueryVariables
  >(GetClientForTransactionDetailPageDocument, options);
}
export type GetClientForTransactionDetailPageQueryHookResult = ReturnType<
  typeof useGetClientForTransactionDetailPageQuery
>;
export type GetClientForTransactionDetailPageLazyQueryHookResult = ReturnType<
  typeof useGetClientForTransactionDetailPageLazyQuery
>;
export type GetClientForTransactionDetailPageSuspenseQueryHookResult = ReturnType<
  typeof useGetClientForTransactionDetailPageSuspenseQuery
>;
export type GetClientForTransactionDetailPageQueryResult = Apollo.QueryResult<
  IGetClientForTransactionDetailPageQuery,
  IGetClientForTransactionDetailPageQueryVariables
>;
export const GetClientForTransactionsPageDocument = gql`
  query getClientForTransactionsPage($id: String) {
    findOneUserEntity(id: $id) {
      id
      role
      companyRole
      mainLocation {
        id
      }
      usersLocations {
        id
        location {
          id
          name
        }
      }
    }
  }
`;

/**
 * __useGetClientForTransactionsPageQuery__
 *
 * To run a query within a React component, call `useGetClientForTransactionsPageQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetClientForTransactionsPageQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetClientForTransactionsPageQuery({
 *   variables: {
 *      id: // value for 'id'
 *   },
 * });
 */
export function useGetClientForTransactionsPageQuery(
  baseOptions?: Apollo.QueryHookOptions<
    IGetClientForTransactionsPageQuery,
    IGetClientForTransactionsPageQueryVariables
  >,
) {
  const options = { ...defaultOptions, ...baseOptions };
  return Apollo.useQuery<IGetClientForTransactionsPageQuery, IGetClientForTransactionsPageQueryVariables>(
    GetClientForTransactionsPageDocument,
    options,
  );
}
export function useGetClientForTransactionsPageLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<
    IGetClientForTransactionsPageQuery,
    IGetClientForTransactionsPageQueryVariables
  >,
) {
  const options = { ...defaultOptions, ...baseOptions };
  return Apollo.useLazyQuery<IGetClientForTransactionsPageQuery, IGetClientForTransactionsPageQueryVariables>(
    GetClientForTransactionsPageDocument,
    options,
  );
}
export function useGetClientForTransactionsPageSuspenseQuery(
  baseOptions?: Apollo.SuspenseQueryHookOptions<
    IGetClientForTransactionsPageQuery,
    IGetClientForTransactionsPageQueryVariables
  >,
) {
  const options = { ...defaultOptions, ...baseOptions };
  return Apollo.useSuspenseQuery<IGetClientForTransactionsPageQuery, IGetClientForTransactionsPageQueryVariables>(
    GetClientForTransactionsPageDocument,
    options,
  );
}
export type GetClientForTransactionsPageQueryHookResult = ReturnType<typeof useGetClientForTransactionsPageQuery>;
export type GetClientForTransactionsPageLazyQueryHookResult = ReturnType<
  typeof useGetClientForTransactionsPageLazyQuery
>;
export type GetClientForTransactionsPageSuspenseQueryHookResult = ReturnType<
  typeof useGetClientForTransactionsPageSuspenseQuery
>;
export type GetClientForTransactionsPageQueryResult = Apollo.QueryResult<
  IGetClientForTransactionsPageQuery,
  IGetClientForTransactionsPageQueryVariables
>;
