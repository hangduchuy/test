import { createSelector } from 'reselect';

import type { RootState } from '../types';

export default class TransactionWizardSelectors {
  static getStepData = (state: RootState) => state.transactionWizard;

  static getAllSteps = createSelector([TransactionWizardSelectors.getStepData], (state) => state);

  static getStep1 = createSelector([TransactionWizardSelectors.getStepData], (state) => state.step1);

  static getStep2 = createSelector([TransactionWizardSelectors.getStepData], (state) => state.step2);

  static getStep3 = createSelector([TransactionWizardSelectors.getStepData], (state) => state.step3);

  static getStep4 = createSelector([TransactionWizardSelectors.getStepData], (state) => state.step4);
}
