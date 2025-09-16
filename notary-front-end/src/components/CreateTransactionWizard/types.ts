import type { IWizardFormProps, IWizardStep } from 'components/Wizard/types';
import type { RecordOf } from 'immutable';
import type { Dispatch, ReactElement, ReactNode, SetStateAction } from 'react';
import type {
  ReduxAppointment,
  TransactionWizardArrayElement,
  TransactionWizardState,
} from 'redux/transaction-wizard/types';
import type { RootState } from 'redux/types';
import type { OutputSelector } from 'reselect';
import type { GeneralFunction } from 'types/common';
import type { ILocation } from 'types/location';
import type { ITransactionType } from 'types/services';
import type { IUser } from 'types/user';

// ===== COMPONENTS PROPS =====
export type ICreateTransactionWizardProps = {
  closeModal: GeneralFunction;
  locations: ILocation[] | undefined;
  isLoadingNecessaryData: boolean | undefined;
  callbacks?: {
    onSubmittingData?: GeneralFunction;
  };
};

export type TransactionStepContext = Partial<{
  step2: {
    hasUnsavedChanges: boolean;
  };
  step3: {
    hasUnsavedChanges: boolean;
  };
  step4: {
    hasUnsavedChanges: boolean;
  };
}>;

export type TransactionOnClickNext = (stepContext?: TransactionStepContext) => void;

export interface ITransactionFormProps extends IWizardFormProps {
  onClickNext?: TransactionOnClickNext;
  locations?: ILocation[];
  transactionTypes?: ITransactionType[];
  invalidAppointments?: ReduxAppointment[];
  step5Props: {
    allDone: boolean;
    isUploadingDocuments: boolean;
  };
}

export type ITransactionWizardStep = IWizardStep<ITransactionFormProps>;

export type IAddSignatoryFormProps = {
  lockedEmail?: string;
  setShowAddForm: React.Dispatch<React.SetStateAction<boolean>>;
  editData?: TransactionWizardArrayElement<'step2', 'reduxSignatories'>;
  onDone?: GeneralFunction;
  submitBtnRef?: React.Ref<HTMLButtonElement>;
};

export type IAddDocumentFormProps = {
  setShowAddForm: React.Dispatch<React.SetStateAction<boolean>>;
  editData?: TransactionWizardArrayElement<'step3', 'reduxDocuments'>;
  onDone?: GeneralFunction;
  submitBtnRef?: React.Ref<HTMLButtonElement>;
};

export type IDataRowProps = {
  mainText: string;
  subText1: string;
  subText2: string;
  avatar: ReactElement;
  hasBorderTop?: boolean;
  rightButtons?: ReactNode;
};

export type IAddSignatoryRowButtonProps = {
  onClick: GeneralFunction;
  buttonText: string;
  shape?: 'square' | 'circle';
};

export type AppointmentSection = 'list' | 'detail';

export type ICompactSignatory = Pick<IUser, 'id' | 'firstName' | 'lastName' | 'email' | 'contacts' | 'avatar'>;

// ===== HOOKS =====

export type UseCheckEmailExistence = (
  customReduxSignatories?: TransactionWizardArrayElement<'step2', 'reduxSignatories'>[],
) => {
  checkEmail: (email: string, excludedReduxIndex?: number) => Promise<boolean>;
};

export type UseInvalidAppointments = () => TransactionWizardArrayElement<'step4', 'reduxAppointments'>[];

export type UseGeneralInformationHandler = () => {
  handle: (signatoryIds: string[]) => Promise<string>;
  loading: boolean;
};

export type IEmailIdPair = {
  email: string;
  id: string;
};
export type UseSignatoryHandler = () => {
  handle: () => Promise<{
    unexpectedError?: boolean;
    success: boolean;
    result: string[] | IEmailIdPair[]; // either duplicateEmails or createdSignatoryIds
  }>;
  loading: boolean;
};

export type UseDocumentHandler = () => {
  handle: (transactionId: string, createdAppointmentIds: string[]) => Promise<void>;
  loading: boolean;
};

export type UseAppointmentHandler = () => {
  handle: (transactionId: string, createdEmailIdPairs: IEmailIdPair[]) => Promise<string[]>;
  loading: boolean;
};

export type Selector<T> = OutputSelector<RootState, T, (res: RecordOf<TransactionWizardState>) => T>;

export type UseRemoveElementInput<TData, TElement> = {
  handleRemove: GeneralFunction;
  selector: Selector<TData>;
  selectedElement: TElement | undefined;
  setSelectedElement: Dispatch<SetStateAction<TElement | undefined>>;
};
