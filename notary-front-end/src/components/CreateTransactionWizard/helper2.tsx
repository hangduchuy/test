// Create the second helper to avoid circular dependency
import type { TransactionFormFinalValues } from 'components/TransactionForm/types';
import type { transactionValidationSchema } from 'components/TransactionForm/validationSchema';
import type { TFunction } from 'i18next';
import omit from 'lodash/omit';
import pick from 'lodash/pick';
import React from 'react';
import type { IStep4Data } from 'redux/transaction-wizard/types';
import type { IAddress } from 'types/transaction';
import type * as Yup from 'yup';

type GetAssociatedAppointmentIdsInputs = {
  fileId: string;
  appointmentIds: string[];
  appointmentData: IStep4Data['reduxAppointments'];
};

/**
 * The appointmentData and appointmentIds arrays have a one-to-one index-based relationship.
 * For every appointment in appointmentData, its unique ID is at the same index in appointmentIds.
 * They're divided into 2 arrays because of technical reasons
 */

export const getAssociatedAppointmentIds = ({
  fileId,
  appointmentData,
  appointmentIds,
}: GetAssociatedAppointmentIdsInputs): string[] =>
  appointmentData
    .map((appointment) => appointment.fileIds?.includes(fileId))
    .map((appointmentNeedsFile, index) => (appointmentNeedsFile ? appointmentIds[index] : null))
    .filter(Boolean) as string[]; // can't be null after the filter, TS is just not smart enough to realize that

export const transformFormikToSubmissionValues = (
  formikValues: Yup.InferType<typeof transactionValidationSchema>,
): TransactionFormFinalValues => {
  const IAddressKeys: (keyof IAddress)[] = ['address1', 'address2', 'city', 'coordinate', 'state', 'zip'];
  const omittedProperties = ['assigners', 'brokerPrice', 'totalFee', 'useDefaultLocation', ...IAddressKeys];

  const returnShippingAddress = pick(formikValues, IAddressKeys) as Pick<
    IAddress,
    'address1' | 'address2' | 'city' | 'state' | 'zip'
  >;

  const otherFinalValues = omit(formikValues, omittedProperties) as Omit<
    TransactionFormFinalValues,
    'returnShippingAddress' | 'assigners'
  >;

  return {
    ...otherFinalValues,
    returnShippingAddress,
    notaryOffer: Number(formikValues.notaryOffer),
    assigners:
      formikValues.assigners?.map((assignerId) => ({
        id: assignerId,
      })) || [],
  };
};

export const getCommonAlertProps = (t: TFunction) => ({
  error: true,
  showCancel: true,
  reverseButtons: true,
  title: t('appModule.deleteRecordTitle'),
  confirmBtnText: <span>{t('appModule.delete')}</span>,
  confirmBtnStyle: { width: 72 },
});
