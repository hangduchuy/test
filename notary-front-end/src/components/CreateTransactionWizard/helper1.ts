import type { IStep4Data } from 'redux/transaction-wizard/types';

import AppointmentsFormWizard from './AppointmentsFormWizard';
import DocumentsFormWizard from './DocumentsFormWizard';
import GeneralFormWizard from './GeneralFormWizard';
import ProcessingIndicator from './ProcessingIndicator';
import SignatoriesFormWizard from './SignatoriesFormWizard';
import type { ITransactionWizardStep } from './types';

export const getTransactionWizardStep: () => ITransactionWizardStep[] = () => [
  { titleId: 'general', component: GeneralFormWizard },
  { titleId: 'signatories.title', component: SignatoriesFormWizard },
  { titleId: 'documents.title', component: DocumentsFormWizard },
  { titleId: 'appointments.title', component: AppointmentsFormWizard },
  { titleId: 'processing', component: ProcessingIndicator },
];

export const getAppointmentsWithoutFailedEmails = (
  appointments: IStep4Data['reduxAppointments'],
  failedEmails: string[],
): IStep4Data['reduxAppointments'] =>
  appointments.map((appointment) => ({
    ...appointment,
    signatoryIds: appointment.signatoryIds?.filter((idOrReduxEmail) => !failedEmails.includes(idOrReduxEmail)),
  }));
