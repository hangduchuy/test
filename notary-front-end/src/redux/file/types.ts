import type { DocumentSubType } from 'types/file';

export interface IFileState {
  error: any;
  isUploading: boolean;
}

export interface IFileActionDispatchPayload {
  urls: string[];
  thumbnailUrls: string[];
  fileTypes: string[];
  files: (File | Blob)[];
  thumbnails: File[];
  userId?: string;
  documentId?: string;
}

export interface IUploadDocument {
  files: File[];
  transactionId: string;
  appointmentIds?: string;
  details?: string;
  subType?: DocumentSubType;
}
export interface IUploadDocumentForNotary extends Omit<IUploadDocument, 'transactionId' | 'appointmentIds'> {
  appointmentId: string;
  status?: string;
  notaryUploadDocument?: string;
}
export interface IGetDocument {
  id: string;
  token: string;
}
