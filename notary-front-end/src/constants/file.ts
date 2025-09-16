import type { DocumentStatus } from 'types/appointments';

export const MAX_FILE_SIZE_MB = 1024;
export const BYTES_PER_MB = 1048576; // 1024*1024

export const UPLOAD_FILE = 'uploadFile';

export enum DocumentFileType {
  RETURNED_DOCUMENT = 'RETURNED_DOCUMENT',
}

export enum ReturnedDocumentStatus {
  SCANNED = 'SCANNED',
  REJECTED = 'REJECTED',
  ACCEPTED = 'ACCEPTED',
  MAILED = 'MAILED',
  UPLOADED = 'UPLOADED',
}
export type ReturnedDocumentStatusTypes = ReturnedDocumentStatus | DocumentStatus;
