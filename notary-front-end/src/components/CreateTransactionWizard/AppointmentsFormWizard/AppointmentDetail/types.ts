import type { UploadFile } from 'antd/lib/upload/interface';
import type { Dispatch, SetStateAction } from 'react';
import type { TransactionWizardArrayElement } from 'redux/transaction-wizard/types';
import { ICreateAppointmentInput, IUpdateAppointmentInput } from 'services/graphql/_generated_/hooks-types';
import type { EnumStringShippingServiceType, IAppointmentState } from 'types/appointments';
import type { GeneralFunction, ICommonCallbackPayload } from 'types/common';
import { IFile } from 'types/file';

export type IAppointmentDetailProps = {
  appointment: TransactionWizardArrayElement<'step4', 'reduxAppointments'> | undefined;
  selectedAppointmentIndex: number;
  onDone?: GeneralFunction;
  disableFetching: boolean | undefined;
  setIsFormDirty: Dispatch<SetStateAction<boolean>>;
};

export type AppointmentDetailFormikValues = {
  address1: string;
  address2?: string;
  autoGenShippingLabel: boolean;
  city: string;
  date: string;
  fileIds?: string[];
  // this will contains actual user ids (for those who are already on the DB) and emails (for those who are redux signatories, don't have ids yet)
  signatoryIds?: string[];
  // just have 1 element
  labelFiles?: UploadFile[];
  latitude?: number;
  longtitude?: number;
  shippingServiceType?: EnumStringShippingServiceType;
  signedTime: string;
  state: string;
  zip: string;
};

export type UseAppointmentMutations = (input: {
  callbacksOnCreate?: ICommonCallbackPayload;
  callbacksOnUpdate?: ICommonCallbackPayload;
  callbacksOnDelete?: ICommonCallbackPayload;
  selectedAppointment?: IAppointmentState;
}) => {
  callCreateAppointmentMutation: (
    input: ICreateAppointmentInput,
    labelFiles: IFile[],
    actionString?: string,
  ) => Promise<string>;
  callDeleteAppointmentMutation: (appointmentData: any, transactionId?: string, actionString?: string) => Promise<void>;
  callUpdateAppointmentMutation: (
    input: IUpdateAppointmentInput,
    labelFiles: IFile[],
    transactionId: string,
  ) => Promise<void>;
  uploadPercentage?: number;
  uploadLabelLoading: boolean;
  updateAppointmentLoading: boolean;
  createAppointmentLoading: boolean;
};
