import {
  getAppointmentsWithoutFailedEmails,
  getTransactionWizardStep,
} from 'components/CreateTransactionWizard/helper1';
import type {
  IEmailIdPair,
  ITransactionFormProps,
  ITransactionWizardStep,
  TransactionOnClickNext,
  TransactionStepContext,
} from 'components/CreateTransactionWizard/types';
import Wizard from 'components/Wizard';
import { getButtonLabel, getComputedSteps } from 'components/Wizard/helpers';
import ROUTES from 'constants/route';
import type { ReactNode } from 'react';
import React, { useCallback, useMemo, useState } from 'react';
import SweetAlert from 'react-bootstrap-sweetalert';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory } from 'react-router';
import TransactionWizardAction from 'redux/transaction-wizard/transaction-wizard.action';
import {
  step1InitData,
  step2InitData,
  step3InitData,
  step4InitData,
} from 'redux/transaction-wizard/transaction-wizard.reducer';
import TransactionWizardSelectors from 'redux/transaction-wizard/transaction-wizard.selectors';
import { getLink } from 'utils';

import CustomPrimaryFooterSection from './CustomPrimaryFooterSection';
import {
  useAppointmentHandler,
  useDocumentHandler,
  useGeneralInformationHandler,
  useInvalidAppointments,
  useSignatoryHandler,
} from './hooks';
import type { ICreateTransactionWizardProps } from './types';

const CreateTransactionWizard: React.FC<ICreateTransactionWizardProps> = ({
  closeModal,
  locations,
  isLoadingNecessaryData,
  callbacks,
}) => {
  const wizardSteps: ITransactionWizardStep[] = getTransactionWizardStep();
  const [currentStep, setCurrentStep] = useState(0);
  const [onlyShowFormContent, setOnlyShowFormContent] = useState(false);

  const { t } = useTranslation();
  const history = useHistory();
  const dispatch = useDispatch();
  const stepsData = useSelector(TransactionWizardSelectors.getAllSteps);

  const [allDone, setAllDone] = useState(false);
  const [isUploadingDocuments, setIsUploadingDocuments] = useState(false);

  const [signatoryErrorModalVisible, setSignatoryErrorModalVisible] = useState(false);
  const [failedSignatoryEmailList, setFailedSignatoryEmailList] = useState<string[]>([]);
  const [hasSignatoryUnexpectedError, setSignatoryUnexpectedError] = useState<boolean | undefined>(false);
  const [customPrimaryFooterSection, setCustomPrimaryFooterSection] = useState<ReactNode>();

  const [appointmentErrorModalVisible, setAppointmentErrorModalVisible] = useState(false);
  const [, setWizardContext] = useState<TransactionStepContext>();

  const [isNextLoading, setIsNextLoading] = useState(false);

  const { dbSelectedSignatories } = useSelector(TransactionWizardSelectors.getStep2);

  const step1Handler = useGeneralInformationHandler();
  const step2Handler = useSignatoryHandler();
  const step3Handler = useDocumentHandler();
  const step4Handler = useAppointmentHandler();

  const invalidAppointments = useInvalidAppointments();

  const onDone = useCallback(async () => {
    setIsNextLoading(true);

    if (invalidAppointments.length !== 0) {
      setAppointmentErrorModalVisible(true);
      setIsNextLoading(false);
      return;
    }

    const { success: hasStep2Succeeded, result, unexpectedError } = await step2Handler.handle();

    if (!hasStep2Succeeded) {
      // this is either the duplicate emails or emails that are failed to invite due to unexpected error
      const failedSignatoryEmails = result as string[];

      setFailedSignatoryEmailList(failedSignatoryEmails);
      setSignatoryErrorModalVisible(true);
      setSignatoryUnexpectedError(unexpectedError);

      setIsNextLoading(false);

      if (unexpectedError) {
        console.log('has unexpected error when creating signatories!');
      }

      if (unexpectedError) {
        dispatch(
          TransactionWizardAction.setStepData({
            step2: step2InitData, // we already invite users if unexpectedError === true
            step4: {
              reduxAppointments: getAppointmentsWithoutFailedEmails(
                stepsData.step4.reduxAppointments,
                failedSignatoryEmails,
              ),
            },
          }),
        );
      }
      return;
    }

    setCurrentStep((curr) => curr + 1);
    setOnlyShowFormContent(true);
    callbacks?.onSubmittingData?.();

    const createdEmailIdPairs = result as IEmailIdPair[];

    const transactionSignatoryIds = [...createdEmailIdPairs, ...dbSelectedSignatories].map((signatory) => signatory.id);
    const transactionId = await step1Handler.handle(transactionSignatoryIds);
    const createdAppointmentIds = await step4Handler.handle(transactionId, createdEmailIdPairs);
    setIsUploadingDocuments(true);
    await step3Handler.handle(transactionId, createdAppointmentIds);
    setIsUploadingDocuments(false);

    setAllDone(true);
    dispatch(
      TransactionWizardAction.setStepData({
        step1: step1InitData,
        step2: step2InitData,
        step3: step3InitData,
        step4: step4InitData,
      }),
    );

    setTimeout(() => history.push(getLink(ROUTES.TRANSACTION_DETAIL, { id: transactionId })), 200);
  }, [
    callbacks,
    dispatch,
    history,
    invalidAppointments.length,
    step1Handler,
    step2Handler,
    step3Handler,
    step4Handler,
    stepsData.step4.reduxAppointments,
  ]);

  const handleClickNext: TransactionOnClickNext = useCallback(
    (context) => {
      setWizardContext((prevContext) => ({
        ...prevContext,
        context,
      }));

      if (currentStep === 0) {
        setCurrentStep((curr) => curr + 1);
        return;
      }

      const { step2, step3, step4 } = context || {};
      const hasUnsavedChanges = step2?.hasUnsavedChanges || step3?.hasUnsavedChanges || step4?.hasUnsavedChanges;

      if (hasUnsavedChanges) {
        setCustomPrimaryFooterSection(
          <CustomPrimaryFooterSection
            currentStep={currentStep}
            onOkClick={() => {
              setCustomPrimaryFooterSection(undefined);
              if (step4?.hasUnsavedChanges) {
                onDone();
              } else {
                setCurrentStep((curr) => curr + 1);
              }
            }}
            onBackClick={() => setCustomPrimaryFooterSection(undefined)}
          />,
        );
        return;
      }

      const isFinishStep = currentStep === wizardSteps.length - 2;
      if (isFinishStep) {
        onDone();
      } else {
        setCurrentStep((curr) => curr + 1);
      }
    },
    [currentStep, onDone, wizardSteps.length],
  );

  const handleClickPrevious = () => {
    setCurrentStep((curr) => curr - 1);
  };

  const type = currentStep < wizardSteps.length - 2 ? 'next' : 'done';
  const saveInfoButtonLabel = getButtonLabel(type);

  const computedSteps = useMemo(() => {
    const formProps: ITransactionFormProps = {
      onClickNext: handleClickNext,
      buttonLabel: saveInfoButtonLabel,
      nextLoading: isNextLoading,
      btnContainerQuerySelector: '.wizard-container .wizard-save-button',
      locations,
      invalidAppointments,
      step5Props: {
        allDone,
        isUploadingDocuments,
      },
    };

    return getComputedSteps<ITransactionFormProps>(
      {
        isDataReady: !isLoadingNecessaryData,
        currentStep,
        formProps,
        wizardSteps,
        titleIdPrefix: 'transactionWizard',
      },
      t,
    );
  }, [
    handleClickNext,
    saveInfoButtonLabel,
    isNextLoading,
    locations,
    invalidAppointments,
    allDone,
    isUploadingDocuments,
    isLoadingNecessaryData,
    currentStep,
    wizardSteps,
    t,
  ]);

  const signatoryIntlPrefix = 'transactionWizard.signatories' as const;
  const signatoryIntlTitleId = `${signatoryIntlPrefix}.${
    hasSignatoryUnexpectedError ? 'unexpectedErrorTitle' : 'duplicateEmailTitle'
  }` as const;
  const signatoryIntlBodyId = `${signatoryIntlPrefix}.${
    hasSignatoryUnexpectedError ? 'unexpectedErrorBody' : 'duplicateEmailBody'
  }` as const;

  const appointmentIntlPrefix = 'transactionWizard.appointments' as const;
  const appointmentIntlTitleId = `${appointmentIntlPrefix}.notValidDataTitle` as const;
  const appointmentIntlBodyId = `${appointmentIntlPrefix}.notValidDataBody` as const;

  return (
    <>
      <Wizard
        hideFinalStep
        onlyShowFormContent={onlyShowFormContent}
        computedSteps={computedSteps}
        currentStep={currentStep}
        defaultButtons={{
          onNext: handleClickNext,
          onPrevious: handleClickPrevious,
          onCancel: closeModal,
          disableCancel: isNextLoading,
          disablePrevious: isNextLoading,
        }}
        primaryFooterSection={customPrimaryFooterSection}
        title='New Transaction'
        containerClassNames='!w-full !min-h-0'
        formContainerClassNames='!p-0'
      />
      <SweetAlert
        error
        show={signatoryErrorModalVisible}
        confirmBtnText='Confirm'
        confirmBtnCssClass='!mx-0'
        title={t(signatoryIntlTitleId)}
        onConfirm={() => {
          setSignatoryErrorModalVisible(false);
        }}>
        {t(signatoryIntlBodyId)}
        <ul className='mt-2 px-0'>
          {failedSignatoryEmailList.map((email, index) => (
            <li key={index} className='font-normal'>
              {email}
            </li>
          ))}
        </ul>
      </SweetAlert>

      <SweetAlert
        error
        show={appointmentErrorModalVisible}
        confirmBtnText='Confirm'
        confirmBtnCssClass='!mx-0'
        title={t(appointmentIntlTitleId)}
        onConfirm={() => {
          setAppointmentErrorModalVisible(false);
        }}>
        {t(appointmentIntlBodyId)}
      </SweetAlert>
    </>
  );
};

export default React.memo(CreateTransactionWizard);
