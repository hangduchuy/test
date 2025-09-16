/* eslint-disable no-prototype-builtins */
import type { ReduxSignatory, TransactionWizardArrayElement } from './types';

export const checkIsPayloadReduxSignatory = (payload: any): payload is ReduxSignatory => {
  type Keys = keyof TransactionWizardArrayElement<'step2', 'reduxSignatories'>;
  const keys: Keys[] = ['isSelected'];
  return keys.every((key) => payload.hasOwnProperty(key)) && !payload.hasOwnProperty('id');
};

export const checkIsPayloadDatabaseSignatory = (
  payload: any,
): payload is TransactionWizardArrayElement<'step2', 'dbSelectedSignatories'> => {
  type Keys = keyof TransactionWizardArrayElement<'step2', 'dbSelectedSignatories'>;
  const keys: Keys[] = ['avatar', 'id'];
  return keys.every((key) => payload.hasOwnProperty(key));
};
