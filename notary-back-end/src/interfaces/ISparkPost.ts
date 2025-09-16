'use strict';

export interface IEmailTemplate {
  token?: string;
  url?: string;
  createdByEmail?: string;
  [key: string]: unknown;
}

export interface ISparkPostResult {
  total_rejected_recipients: number;
  total_accepted_recipients: number;
  id: string;
}

export interface IEmailDisable {
  profile: boolean;
  transaction: boolean;
  appointment: boolean;
  assignment: boolean;
  invoice: boolean;
  payment: boolean;
  all: boolean;
}
