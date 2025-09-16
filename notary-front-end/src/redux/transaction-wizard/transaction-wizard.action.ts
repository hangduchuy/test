import { createPayloadAction } from '../helpers';
import type { StandardAction } from '../types';
import type { StepsHasArrayElement, TransactionWizardArrayElement, TransactionWizardState } from './types';

export default class TransactionWizardAction {
  static TYPES = {
    SET_STEP_DATA: 'transactionWizard/SET_STEP_DATA',

    ADD_STEP_2_ELEMENT: 'transactionWizard/ADD_STEP_2_ELEMENT',
    ADD_STEP_3_ELEMENT: 'transactionWizard/ADD_STEP_3_ELEMENT',
    ADD_STEP_4_ELEMENT: 'transactionWizard/ADD_STEP_4_ELEMENT',

    EDIT_STEP_2_ELEMENT: 'transactionWizard/EDIT_STEP_2_ELEMENT',
    EDIT_STEP_3_ELEMENT: 'transactionWizard/EDIT_STEP_3_ELEMENT',
    EDIT_STEP_4_ELEMENT: 'transactionWizard/EDIT_STEP_4_ELEMENT',

    REMOVE_STEP_2_ELEMENT: 'transactionWizard/REMOVE_STEP_2_ELEMENT',
    REMOVE_STEP_3_ELEMENT: 'transactionWizard/REMOVE_STEP_3_ELEMENT',
    REMOVE_STEP_4_ELEMENT: 'transactionWizard/REMOVE_STEP_4_ELEMENT',
  };

  static setStepData = (payload: Partial<TransactionWizardState>): StandardAction =>
    createPayloadAction(this.TYPES.SET_STEP_DATA, payload);

  static addStepElement = <T extends keyof StepsHasArrayElement, E extends keyof TransactionWizardState[T]>(
    step: T,
    payload: TransactionWizardArrayElement<T, E>,
  ): StandardAction => {
    let action: string;
    switch (step) {
      case 'step2':
        action = this.TYPES.ADD_STEP_2_ELEMENT;
        break;
      case 'step3':
        action = this.TYPES.ADD_STEP_3_ELEMENT;
        break;
      case 'step4':
        action = this.TYPES.ADD_STEP_4_ELEMENT;
        break;
      default:
        throw new Error('Invalid step');
    }

    return createPayloadAction(action, payload);
  };

  static editStepElement = <T extends keyof StepsHasArrayElement, E extends keyof TransactionWizardState[T]>(
    step: T,
    payload: TransactionWizardArrayElement<T, E>,
  ): StandardAction => {
    let action: string;
    switch (step) {
      case 'step2':
        action = this.TYPES.EDIT_STEP_2_ELEMENT;
        break;
      case 'step3':
        action = this.TYPES.EDIT_STEP_3_ELEMENT;
        break;
      case 'step4':
        action = this.TYPES.EDIT_STEP_4_ELEMENT;
        break;
      default:
        throw new Error('Invalid step');
    }
    return createPayloadAction(action, payload);
  };

  static removeStepElement = <T extends keyof StepsHasArrayElement, E extends keyof TransactionWizardState[T]>(
    step: T,
    payload: TransactionWizardArrayElement<T, E>,
  ): StandardAction => {
    let action: string;
    switch (step) {
      case 'step2':
        action = this.TYPES.REMOVE_STEP_2_ELEMENT;
        break;
      case 'step3':
        action = this.TYPES.REMOVE_STEP_3_ELEMENT;
        break;
      case 'step4':
        action = this.TYPES.REMOVE_STEP_4_ELEMENT;
        break;
      default:
        throw new Error('Invalid step');
    }
    return createPayloadAction(action, payload);
  };
}
