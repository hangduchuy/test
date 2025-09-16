export enum LogLevelEnum {
  INFO = 'INFO',
  WARNING = 'WARNING',
  ERROR = 'ERROR',
}

export enum LogTypeEnum {
  /**
   * Linking
   * Downloading
   * Uploading
   */
  DOCUMENT = 'DOCUMENT',
  /**
   * Changing time
   * Changing address
   * ...
   */
  APPOINTMENT = 'APPOINTMENT',
  /**
   * Changing type
   * Changing ref
   * ...
   */
  TRANSACTION = 'TRANSACTION',
  /**
   * ... (other un-classified types)
   */
  GENERAL = 'GENERAL',
}

export enum ActivityLogEnum {
  CREATED = 'CREATED',
  MODIFIED = 'MODIFIED',
  FILE_ACTION = 'FILE_ACTION',
  STATUS = 'STATUS',
  CANCELLED = 'CANCELLED',
}

export enum LogSubTypeEnum {
  CREATE_APPOINTMENT,
  CHANGE_APPOINTMENT_TIME,
  CREATE_TRANSACTION,
  CHANGE_TRANSACTION_TYPE,
  CANCEL_TRANSACTION,
  ADD_DOC_TRANSACTION,
  DELETE_DOC_TRANSACTION,
  LINK_DOC_APPOINTMENT,
  UNLINK_DOC_APPOINTMENT,
  ACCEPT_APPOINTMENT,
  REJECT_APPOINTMENT,
  DELETE_APPOINTMENT,
  CANCEL_APPOINTMENT,
  NEGOTIATE_APPOINTMENT,
  DOWNLOAD_FILE,
  UPLOAD_FILE,
}

export const DOCUMENT_LOG_EVENT = 'DOCUMENT_LOG_EVENT';
