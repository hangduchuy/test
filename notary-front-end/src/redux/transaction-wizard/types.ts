import type { UploadFile } from 'antd/lib/upload/interface';
import type { AppointmentDetailFormikValues } from 'components/CreateTransactionWizard/AppointmentsFormWizard/AppointmentDetail/types';
import type { AddSignatoryFormikValues } from 'components/CreateTransactionWizard/SignatoriesFormWizard/SignatoryInfoForm/types';
import type { ICompactSignatory } from 'components/CreateTransactionWizard/types';
import type { TransactionFormikValues } from 'components/TransactionForm/types';
import type { DocumentSubType } from 'types/file';

export type ReduxSignatory = AddSignatoryFormikValues & {
  tempId: string;
  isEditing: boolean;
  isSelected: boolean;
};

export type ReduxDocument = {
  tempId: string;
  details: {
    description: string;
    notes?: string;
  };
  // just have 1 file
  files: UploadFile[];
  subType: DocumentSubType;
  isEditing?: boolean;
};

export type ReduxAppointment = AppointmentDetailFormikValues & {
  tempId: string;
  justCreated: boolean;
};

export type IStep1Data = {
  generalInformation: TransactionFormikValues;
};

export type IStep2Data = {
  reduxSignatories: ReduxSignatory[];
  dbSelectedSignatories: ICompactSignatory[];
};

export type IStep3Data = {
  reduxDocuments: ReduxDocument[];
};
export type IStep4Data = {
  reduxAppointments: ReduxAppointment[];
};

export interface TransactionWizardState {
  step1: IStep1Data;
  step2: IStep2Data;
  step3: IStep3Data;
  step4: IStep4Data;
}

export type StepsHasArrayElement = Omit<TransactionWizardState, 'step1'>;

type StepDataType<T extends keyof StepsHasArrayElement> = TransactionWizardState[T];

export type TransactionWizardArrayElement<
  T extends keyof StepsHasArrayElement,
  E extends keyof TransactionWizardState[T],
> = StepDataType<T>[E] extends any[] ? StepDataType<T>[E][number] : StepDataType<T>[E];

export type EntireStepData = Partial<TransactionWizardState>;

type AnyTransactionWizardArrayElement = {
  [K in keyof StepsHasArrayElement]: {
    [E in keyof TransactionWizardState[K]]: StepDataType<K>[E] extends any[]
      ? StepDataType<K>[E][number]
      : StepDataType<K>[E];
  }[keyof TransactionWizardState[K]];
}[keyof StepsHasArrayElement];

export type TransactionWizardPayload = EntireStepData | AnyTransactionWizardArrayElement;
