/* eslint-disable no-restricted-syntax */
/* eslint-disable no-await-in-loop */
import type { FetchResult } from '@apollo/client';
import { useMutation } from '@apollo/client';
import { useAppointmentMutations } from 'components/Transaction/TransactionDetailTab/TransactionForm/hooks';
import type { TransactionFormFinalValues } from 'components/TransactionForm/types';
import { FORMAT_DATE, FORMAT_DATE_TIME } from 'constants/days';
import { useLazyGetSingleSignatory } from 'hooks/apollo/queries/Users/useGetSingleUser';
import useUploadTransactionAppointmentFile from 'hooks/useUploadTransactionAppointmentFile';
import isEqual from 'lodash/isEqual';
import uniq from 'lodash/uniq';
import moment from 'moment';
import type React from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import FileSelectors from 'redux/file/file.selectors';
import TransactionWizardSelectors from 'redux/transaction-wizard/transaction-wizard.selectors';
import type { TransactionWizardArrayElement } from 'redux/transaction-wizard/types';
import { ICreateAppointmentInput, ScheduledNotaryType } from 'services/graphql/_generated_/hooks-types';
import { CREATE_TRANSACTION } from 'services/graphql/mutations/transactions';
import type { IAppointmentState, ShippingServiceType } from 'types/appointments';
import type { ITransaction } from 'types/transaction';
import { createNewSignatories, defaultNotification, getFormattedDate } from 'utils';
import { validate as uuidValidate } from 'uuid';

import { getAssociatedAppointmentIds, transformFormikToSubmissionValues } from './helper2';
import type {
  IEmailIdPair,
  TransactionOnClickNext,
  UseAppointmentHandler,
  UseCheckEmailExistence,
  UseDocumentHandler,
  UseGeneralInformationHandler,
  UseInvalidAppointments,
  UseSignatoryHandler,
} from './types';

export const useCheckEmailExistence: UseCheckEmailExistence = (customReduxSignatories) => {
  const [fetchSignatory] = useLazyGetSingleSignatory({
    fetchPolicy: 'network-only',
  });

  const { reduxSignatories } = useSelector(TransactionWizardSelectors.getStep2);

  const checkEmailExistOnRedux = (email: string, excludeIndex?: number) => {
    const finalReduxSignatories = customReduxSignatories ?? reduxSignatories;

    const reduxEmails = finalReduxSignatories.map((signatory) => signatory.email);
    const indexOnRedux = reduxEmails.indexOf(email.toLowerCase());
    return indexOnRedux > -1 && indexOnRedux !== excludeIndex;
  };

  const checkEmail = async (email: string, excludedReduxIndex?: number): Promise<boolean> => {
    try {
      const response = await fetchSignatory({
        variables: {
          email: email.toLowerCase(),
        },
      });
      const emailExistsOnDb = !!response?.data?.findOneSignatory;
      const emailExitsOnRedux = checkEmailExistOnRedux(email, excludedReduxIndex);
      return emailExistsOnDb || emailExitsOnRedux;
    } catch (error) {
      const emailExistsOnDb = false;
      const emailExitsOnRedux = checkEmailExistOnRedux(email, excludedReduxIndex);
      return emailExistsOnDb || emailExitsOnRedux;
    }
  };

  return { checkEmail };
};

export const useInvalidAppointments: UseInvalidAppointments = () => {
  const { reduxAppointments } = useSelector(TransactionWizardSelectors.getStep4);
  const invalidAppointments = reduxAppointments.filter((appointment) => appointment.signatoryIds?.length === 0);
  return invalidAppointments;
};

export const useSubmitOnDataChange = <StepDataType,>(
  stepData: StepDataType,
  initialData: StepDataType,
  onClickNext?: TransactionOnClickNext,
): {
  setSubmitButtonClicked: React.Dispatch<React.SetStateAction<boolean>>;
  stepData?: StepDataType;
} => {
  const [submitButtonClicked, setSubmitButtonClicked] = useState(false);

  useEffect(() => {
    const haveData = !isEqual(stepData, initialData) && stepData !== undefined;
    if (!haveData || !submitButtonClicked) return;

    setSubmitButtonClicked(false);
    onClickNext?.();
  }, [stepData, initialData, onClickNext, submitButtonClicked]);

  return {
    setSubmitButtonClicked,
    stepData,
  };
};

export const useGeneralInformationHandler: UseGeneralInformationHandler = () => {
  const { generalInformation } = useSelector(TransactionWizardSelectors.getStep1);

  const [createTransaction, { loading }] = useMutation(CREATE_TRANSACTION);

  const handle = async (signatoryIds: string[]) => {
    const finalValues: TransactionFormFinalValues = transformFormikToSubmissionValues(generalInformation);
    let response: FetchResult<{ createTransactionEntity: ITransaction }> = {};
    response = await createTransaction({
      variables: {
        doc: {
          ...finalValues,
          signatoryIds,
        },
      },
    });

    return response.data?.createTransactionEntity.id || '';
  };

  return {
    handle,
    loading,
  };
};

export const useSignatoryHandler: UseSignatoryHandler = () => {
  const { reduxSignatories } = useSelector(TransactionWizardSelectors.getStep2);

  const [isCreatingSignatories, setIsCreatingSignatories] = useState(false);

  const { checkEmail } = useCheckEmailExistence(reduxSignatories);

  const doFinalEmailChecking = async (
    emails: string[],
    finalReduxSignatories: TransactionWizardArrayElement<'step2', 'reduxSignatories'>[],
  ) => {
    const checkingEmailsPromises: Promise<boolean>[] = emails.map((email, index) => checkEmail(email, index));

    const checkingEmailResults = await Promise.all(checkingEmailsPromises);
    const duplicateEmails = checkingEmailResults
      .map((result, index) => (result ? finalReduxSignatories[index].email : null))
      .filter(Boolean) as string[]; // can't be null after the filter, TS is just not smart enough to realize that

    return duplicateEmails;
  };

  const handle = async () => {
    setIsCreatingSignatories(true);
    const duplicateEmails = await doFinalEmailChecking(
      reduxSignatories.map((signatory) => signatory.email),
      reduxSignatories,
    );

    if (duplicateEmails.length > 0) {
      setIsCreatingSignatories(false);
      return {
        success: false,
        result: duplicateEmails,
      };
    }

    const createdEmailIdPairs = (await createNewSignatories(reduxSignatories)).filter(Boolean);

    // indicates that some account have not been created
    const failedPairs = createdEmailIdPairs.filter((emailIdPair) => emailIdPair.id === '');
    if (failedPairs.length !== 0) {
      setIsCreatingSignatories(false);
      return {
        success: false,
        unexpectedError: true,
        result: failedPairs.map((pair) => pair.email),
      };
    }

    setIsCreatingSignatories(false);
    return {
      success: true,
      result: createdEmailIdPairs,
    };
  };
  return {
    handle,
    loading: isCreatingSignatories,
  };
};

export const useDocumentHandler: UseDocumentHandler = () => {
  const [isUploadingDocuments, setIsUploadingDocuments] = useState(false);

  const isUploadingFile = useSelector(FileSelectors.getLoading);
  const { reduxDocuments } = useSelector(TransactionWizardSelectors.getStep3);
  const { reduxAppointments } = useSelector(TransactionWizardSelectors.getStep4);

  const { uploadDocument } = useUploadTransactionAppointmentFile();

  const onFailure = (err: any) => {
    console.log('Error during uploading a document:', err);
    defaultNotification({ failure: 'Something went wrong when uploading a document! Please try again later.' });
  };

  const onSuccess = () => {
    console.log('this file is uploaded!');
  };

  const waitForCondition = (conditionChecker: () => boolean) =>
    new Promise((resolve) => {
      if (conditionChecker()) {
        resolve(null);
      } else {
        const checkInterval = setInterval(() => {
          if (conditionChecker()) {
            clearInterval(checkInterval);
            resolve(null);
          }
        }, 50);
      }
    });

  const isUploadingFileRef = useRef(isUploadingFile);

  useEffect(() => {
    isUploadingFileRef.current = isUploadingFile;
  }, [isUploadingFile]);

  const handle = async (transactionId: string, createdAppointmentIds: string[]) => {
    setIsUploadingDocuments(true);

    if (reduxDocuments.length === 0) {
      setIsUploadingDocuments(false);
      return;
    }

    // Upload the first file and wait for it
    const [firstDocument] = reduxDocuments;
    const firstUploadDocumentData = {
      transactionId,
      ...firstDocument,
    };
    const firstAppointmentIds = getAssociatedAppointmentIds({
      fileId: firstDocument.files[0].uid,
      appointmentIds: createdAppointmentIds,
      appointmentData: reduxAppointments,
    });

    // eslint-disable-next-line no-async-promise-executor
    await new Promise(async (resolve, reject) => {
      await uploadDocument({
        callbacks: {
          fail: (error) => {
            onFailure(error);
            reject(error);
          },
          success: () => {
            onSuccess();
            resolve(null);
          },
        },
        appointmentIds: firstAppointmentIds,
        ...firstUploadDocumentData,
      });

      await waitForCondition(() => isUploadingFileRef.current);
    });

    // Wait for the first file upload to be complete
    await waitForCondition(() => !isUploadingFileRef.current);

    const uploadPromises = reduxDocuments.slice(1).map((document) => {
      const uploadDocumentData = {
        transactionId,
        ...document,
      };
      const appointmentIds = getAssociatedAppointmentIds({
        fileId: document.files[0].uid,
        appointmentData: reduxAppointments,
        appointmentIds: createdAppointmentIds,
      });

      // eslint-disable-next-line no-async-promise-executor
      return new Promise(async (resolve, reject) => {
        await uploadDocument({
          callbacks: {
            fail: (error) => {
              onFailure(error);
              reject(error);
            },
            success: () => {
              onSuccess();
              resolve(null);
            },
          },
          appointmentIds,
          ...uploadDocumentData,
        });
      });
    });

    // Wait for all uploads to complete
    await Promise.all(uploadPromises);

    setIsUploadingDocuments(false);
  };
  return {
    handle,
    loading: isUploadingDocuments,
  };
};

export const useAppointmentHandler: UseAppointmentHandler = () => {
  const { reduxAppointments } = useSelector(TransactionWizardSelectors.getStep4);

  const [isCreatingAppointments, setIsCreatingAppointments] = useState(false);

  const onFailure = (err: any) => {
    console.log('Error during creating an appointment:', err);
    defaultNotification({ failure: 'Something went wrong when creating an appointment, please try again later.' });
  };

  const { callCreateAppointmentMutation } = useAppointmentMutations({
    callbacksOnCreate: { callbackOnFailure: onFailure },
  });

  // mixedData is either uuid or email we get from the appointment detail form
  const getFinalSignatoryIds = (mixedData: string[], dictionary: IEmailIdPair[]): string[] =>
    mixedData
      .map((data) => {
        if (uuidValidate(data)) {
          return data;
        }
        const matchedPair = dictionary.find((pair) => pair.email === data);

        return matchedPair ? matchedPair.id : null; // theoretically, matchedPair is always be found, but we have to prepare for the worst
      })
      .filter(Boolean) as string[]; // can't be null after the filter, TS is just not smart enough to realize that

  const handle = async (transactionId: string, createdEmailIdPairs: IEmailIdPair[]) => {
    setIsCreatingAppointments(true);
    const promises = reduxAppointments.map((appointment) => {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { justCreated, tempId, ...appointmentData } = appointment;
      const [appointmentDate] = getFormattedDate(appointmentData.date);
      const convertedAppointmentDate = moment(appointmentDate).format(FORMAT_DATE);

      const newAppointmentsData: ICreateAppointmentInput = {
        type: ScheduledNotaryType.IN_PERSON,
        signatoryIds: getFinalSignatoryIds(appointmentData.signatoryIds || [], createdEmailIdPairs),
        date: moment(`${convertedAppointmentDate} ${appointmentData.signedTime}`, FORMAT_DATE_TIME).toISOString(),
        address: {
          address1: appointmentData.address1,
          address2: appointmentData.address2 || '',
          city: appointmentData.city,
          state: appointmentData.state,
          zip: appointmentData.zip,
          coordinate: [appointmentData.longtitude, appointmentData.latitude],
        },
        // this is local file ids generated by the file input, not the actual ones from the database => can't use it here
        // fileIds: appointmentData.fileIds || [],
        autoGenShippingLabel: appointmentData.autoGenShippingLabel,
        transactionId,
        shippingOptions: appointmentData.shippingServiceType
          ? { serviceType: appointmentData.shippingServiceType as ShippingServiceType }
          : undefined,
      };
      return () => callCreateAppointmentMutation(newAppointmentsData, appointmentData.labelFiles as any);
    });

    const result: string[] = [];
    for (const promise of promises) {
      const id = await promise();
      result.push(id);
    }
    // const result = await Promise.all(promises);
    setIsCreatingAppointments(true);
    return result;
  };

  return {
    handle,
    loading: isCreatingAppointments,
  };
};
