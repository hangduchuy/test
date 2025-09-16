import type { ReturnedDocumentStatus } from 'constants/file';

import type { IAppointment } from './appointments';
import type { IUser } from './user';

export interface IFile {
  name: string;
  path: string;
  id: string;
  // uid?: string;
  pipeFrom: string;
  thumbnailPipeFrom?: string;
  details: Record<string, any>;
  size?: number;
  type?: string;
  extension?: string;
}
export enum DocumentSubType {
  COMMON = 'COMMON',
  SHIPPING_LABEL = 'SHIPPING_LABEL',
  SCANNED = 'SCANNED',
}

export interface IDocument<T = IFile> {
  id: string;
  details: Record<string, any>;
  subType: DocumentSubType;
  files: T[];
  user?: string;
}

export interface IFileTableProps extends Partial<IFile> {
  key: string;
  sizeAsKb: string;
}

export interface IReturnedDocumentFeedback {
  // the scalar type: DateTime in GraphQL is interpreted as a date string
  createdAt: string;
  files: IFile[];
  content: string;
  status: 'ACCEPTED' | 'REJECTED';
  user: IUser;
}

export interface IReturnedDocument extends Omit<IDocument, 'subType' | 'files'> {
  file: IFile;
  appointment: IAppointment;
  status: ReturnedDocumentStatus;
  allVersion: number[];
  statusUpdatedAt: Date;
  feedback: IReturnedDocumentFeedback;
}
