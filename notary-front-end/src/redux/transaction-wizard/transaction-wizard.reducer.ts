/* eslint-disable @typescript-eslint/default-param-last */
import type { RecordOf } from 'immutable';
import { Record } from 'immutable';
import pick from 'lodash/pick';

import type { StandardAction } from '../types';
import { checkIsPayloadDatabaseSignatory, checkIsPayloadReduxSignatory } from './helpers';
import TransactionWizardAction from './transaction-wizard.action';
import type {
  IStep1Data,
  IStep2Data,
  IStep3Data,
  IStep4Data,
  TransactionWizardArrayElement,
  TransactionWizardPayload,
  TransactionWizardState,
} from './types';

export const step1InitData: IStep1Data = {
  generalInformation: {
    description: '',
    location: '',
    reference: '',
    requiredScanDoc: false,
    address1: '',
    address2: '',
    city: '',
    state: '',
    zip: '',
    assigners: [],
    notaryOffer: 0,
    brokerPrice: 0,
    transactionType: '',
    useDefaultLocation: true,
  },
};

export const step2InitData: IStep2Data = {
  reduxSignatories: [],
  dbSelectedSignatories: [],
};
export const step3InitData: IStep3Data = {
  reduxDocuments: [],
};
export const step4InitData: IStep4Data = {
  reduxAppointments: [],
};

export const transactionWizardInitData: TransactionWizardState = {
  step1: step1InitData,
  step2: step2InitData,
  step3: step3InitData,
  step4: step4InitData,
};

const initialState = Record(transactionWizardInitData)(transactionWizardInitData);

// "state" variable received from getReducer due to unknown bug, sometimes has no initial data, making the combined state messed up
// this is a workaround
const combineState = (state: RecordOf<TransactionWizardState>, data: any) =>
  ({
    ...pick(state, ['step1', 'step2', 'step3', 'step4']),
    ...data,
  }) as RecordOf<TransactionWizardState>;

export default class TransactionWizardReducer {
  static getReducer(
    state: RecordOf<TransactionWizardState> = initialState,
    action: StandardAction<TransactionWizardPayload>,
  ): RecordOf<TransactionWizardState> {
    switch (action.type) {
      case TransactionWizardAction.TYPES.SET_STEP_DATA: {
        return combineState(state, action.payload);
      }
      case TransactionWizardAction.TYPES.ADD_STEP_2_ELEMENT: {
        let { step2 } = state;
        const { payload } = action;

        if (checkIsPayloadReduxSignatory(payload)) {
          const signatoryPayload = payload;
          step2 = {
            reduxSignatories: [
              {
                ...signatoryPayload,
                email: signatoryPayload.email.toLowerCase(),
              },
              ...step2.reduxSignatories,
            ],
            dbSelectedSignatories: step2.dbSelectedSignatories,
          };
        } else if (checkIsPayloadDatabaseSignatory(payload)) {
          const dbSignatoryPayload = payload;
          step2 = {
            reduxSignatories: step2.reduxSignatories,
            dbSelectedSignatories: [dbSignatoryPayload, ...step2.dbSelectedSignatories],
          };
        }

        return combineState(state, { step2 });
      }

      case TransactionWizardAction.TYPES.ADD_STEP_3_ELEMENT: {
        const documentPayload = action.payload as TransactionWizardArrayElement<'step3', 'reduxDocuments'>;
        const step3: IStep3Data = {
          reduxDocuments: [documentPayload, ...state.step3.reduxDocuments],
        };

        return combineState(state, { step3 });
      }

      case TransactionWizardAction.TYPES.ADD_STEP_4_ELEMENT: {
        let { step4 } = state;
        const appointmentPayload = action.payload as TransactionWizardArrayElement<'step4', 'reduxAppointments'>;
        step4 = {
          reduxAppointments: [appointmentPayload, ...step4.reduxAppointments],
        };

        return combineState(state, { step4 });
      }

      case TransactionWizardAction.TYPES.EDIT_STEP_2_ELEMENT: {
        const { payload } = action;
        let { step2, step4 } = state;

        if (checkIsPayloadReduxSignatory(payload)) {
          const { reduxSignatories: createdSignatories } = state.step2;
          const signatoryPayload = payload;

          const createdReduxIndex = createdSignatories.findIndex((signatory) => {
            return signatory.tempId === signatoryPayload.tempId;
          });

          step2 = {
            reduxSignatories: createdSignatories.map((signatory, arrayIndex) => {
              if (arrayIndex === createdReduxIndex) {
                return {
                  ...signatoryPayload,
                  tempId: signatory.tempId,
                  email: signatoryPayload.email.toLowerCase(),
                };
              }
              return signatory;
            }),
            dbSelectedSignatories: state.step2.dbSelectedSignatories,
          };

          if (!signatoryPayload.isSelected) {
            step4 = {
              reduxAppointments: step4.reduxAppointments.map((appointment) => ({
                ...appointment,
                signatoryIds: appointment.signatoryIds?.filter((id) => {
                  return id !== signatoryPayload.email;
                }),
              })),
            };
          }
        }
        return combineState(state, { step2, step4 });
      }

      case TransactionWizardAction.TYPES.EDIT_STEP_3_ELEMENT: {
        const { payload } = action;
        let { step3, step4 } = state;

        const documentPayload = payload as TransactionWizardArrayElement<'step3', 'reduxDocuments'>;

        const createdReduxIndex = step3.reduxDocuments.findIndex((document) => {
          return document.tempId === documentPayload.tempId;
        });

        const removedFileUid = step3.reduxDocuments[createdReduxIndex].files[0].uid;

        step3 = {
          reduxDocuments: step3.reduxDocuments.map((document, arrayIndex) => {
            if (arrayIndex === createdReduxIndex) {
              return {
                ...documentPayload,
                tempId: document.tempId,
              };
            }
            return document;
          }),
        };

        step4 = {
          reduxAppointments: step4.reduxAppointments.map((appointment) => ({
            ...appointment,
            fileIds: appointment.fileIds?.filter((uid) => uid !== removedFileUid),
          })),
        };

        return combineState(state, { step3, step4 });
      }

      case TransactionWizardAction.TYPES.EDIT_STEP_4_ELEMENT: {
        const { reduxAppointments } = state.step4;

        const appointmentPayload = action.payload as TransactionWizardArrayElement<'step4', 'reduxAppointments'>;
        const createdReduxIndex = reduxAppointments.findIndex(
          (appointment) => appointment.tempId === appointmentPayload.tempId,
        );

        const step4: IStep4Data = {
          reduxAppointments: reduxAppointments.map((appointment, arrayIndex) => {
            if (arrayIndex === createdReduxIndex) {
              return {
                ...appointmentPayload,
                tempId: appointment.tempId,
              };
            }
            return appointment;
          }),
        };

        return combineState(state, { step4 });
      }

      case TransactionWizardAction.TYPES.REMOVE_STEP_2_ELEMENT: {
        const { reduxSignatories, dbSelectedSignatories } = state.step2;
        let { step2, step4 } = state;
        const { payload } = action;

        if (checkIsPayloadReduxSignatory(payload)) {
          const signatoryPayload = payload;

          step2 = {
            reduxSignatories: reduxSignatories.filter((element) => element !== action.payload),
            dbSelectedSignatories,
          };

          step4 = {
            reduxAppointments: step4.reduxAppointments.map((appointment) => ({
              ...appointment,
              signatoryIds: appointment.signatoryIds?.filter((id) => id !== signatoryPayload.email),
            })),
          };
        } else if (checkIsPayloadDatabaseSignatory(payload)) {
          const dbSelectedSigPayload = payload;

          step2 = {
            reduxSignatories,
            dbSelectedSignatories: dbSelectedSignatories.filter(
              (dbSelectedSig) => dbSelectedSig.id !== dbSelectedSigPayload.id,
            ),
          };

          step4 = {
            reduxAppointments: step4.reduxAppointments.map((appointment) => ({
              ...appointment,
              signatoryIds: appointment.signatoryIds?.filter((id) => id !== dbSelectedSigPayload.id),
            })),
          };
        }
        return combineState(state, { step2, step4 });
      }

      case TransactionWizardAction.TYPES.REMOVE_STEP_3_ELEMENT: {
        const documentPayload = action.payload as TransactionWizardArrayElement<'step3', 'reduxDocuments'>;

        const step3: IStep3Data = {
          reduxDocuments: state.step3.reduxDocuments.filter((document) => document.tempId !== documentPayload.tempId),
        };

        const step4: IStep4Data = {
          reduxAppointments: state.step4.reduxAppointments.map((appointment) => ({
            ...appointment,
            fileIds: appointment.fileIds?.filter((id) => id !== documentPayload.files[0].uid),
          })),
        };

        return combineState(state, { step3, step4 });
      }

      case TransactionWizardAction.TYPES.REMOVE_STEP_4_ELEMENT: {
        const { reduxAppointments } = state.step4;
        const appointmentPayload = action.payload as TransactionWizardArrayElement<'step4', 'reduxAppointments'>;

        const step4: IStep4Data = {
          reduxAppointments: reduxAppointments.filter(
            (appointment) => appointment.tempId !== appointmentPayload.tempId,
          ),
        };

        return combineState(state, { step4 });
      }

      default:
        return state;
    }
  }
}
