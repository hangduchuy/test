'use strict';

export enum AppointmentStatus {
  OPEN = 'OPEN',
  APPROVED = 'APPROVED',
  REQUESTED = 'REQUESTED',
  CANCELLED = 'CANCELLED',
  COMPLETED = 'COMPLETED',
}

export enum AppointmentDocumentStatus {
  NONE = 'NONE',
  SCANNED = 'SCANNED', // notary scan and send a digital version back to client
  MAILED = 'MAILED', // notary send signed document (paper version) back to client
  UPLOADED = 'UPLOADED',
  ACCEPTED = 'ACCEPTED', // client accepted signed document
  REJECTED = 'REJECTED', // client rejected signed document
}

export enum AppointmentConditionField {
  STATUS = 'status',
  DOCUMENT_STATUS = 'documentStatus',
  COMPANY = 'company',
  ASSIGNED_TO_NOTARY = 'assignedToNotary',
  ASSIGNERS = 'assigners',
  CREATED_BY = 'createdBy',
  STATE = 'state',
  FROM_DATE = 'fromDate',
  TO_DATE = 'toDate',
  LOCATION_IDS = 'locationIds',
  ASSIGNMENT_STATUS = 'assignmentStatus',
  ASSIGNED_TO_SIGNATORY = 'assignedToSignatory',
}

export enum AppointmentEvent {
  ASSIGN_NOTARY = 'ASSIGN_NOTARY',
}

export enum AutoAssignStatus {
  NONE = 'NONE',
  RUNNING = 'RUNNING',
  PAUSE = 'PAUSE',
}
