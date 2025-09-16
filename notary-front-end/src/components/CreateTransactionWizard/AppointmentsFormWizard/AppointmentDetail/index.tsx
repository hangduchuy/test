import classNames from 'classnames';
import ButtonWithSpinner from 'components/common/ButtonWithSpinner';
import InputFieldsGenerator from 'components/InputFieldsGenerator';
import { useSingleGetTransactionType } from 'hooks/apollo/queries/Transactions/useGetTransactionType';
import { useYupForm } from 'hooks/useYupForm';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import TransactionWizardAction from 'redux/transaction-wizard/transaction-wizard.action';
import TransactionWizardSelectors from 'redux/transaction-wizard/transaction-wizard.selectors';
import type { ReduxAppointment } from 'redux/transaction-wizard/types';
import { ShippingServiceType } from 'types/appointments';
import { INPUT_TYPE } from 'types/input';
import type { InputProps } from 'types/profile';
import type { ITransactionType } from 'types/services';
import type { IUser } from 'types/user';
import { getFullName } from 'utils';
import { v4 as uuidv4 } from 'uuid';
import type * as Yup from 'yup';

import { getAppointmentInitialValues, staticFormFields as addressFormFields, validationSchema } from './formik';
import { StyledForm } from './styled';
import type { IAppointmentDetailProps } from './types';

const AppointmentDetail: React.FC<IAppointmentDetailProps> = ({
  appointment,
  selectedAppointmentIndex,
  onDone,
  disableFetching,
  setIsFormDirty,
}) => {
  const { generalInformation } = useSelector(TransactionWizardSelectors.getStep1);
  const { reduxSignatories, dbSelectedSignatories } = useSelector(TransactionWizardSelectors.getStep2);

  const {
    content: transactionType,
    // loading: loadingTransactionType,
    // refetch: refetchTransactionType,
  } = useSingleGetTransactionType<ITransactionType>({
    skip: disableFetching,
    variables: { id: generalInformation.transactionType },
  });
  const durationInMinutes: number | undefined = transactionType?.configs?.IN_PERSON?.duration;

  const [currentNewValues, setCurrentNewValues] = useState(getAppointmentInitialValues());
  const [isSubmitButtonPinned, setIsPinned] = useState(false);
  const buttonRef = useRef(null);

  const currentIndexRef = useRef(selectedAppointmentIndex);
  const prevIndexRef = useRef<number | null>(null);

  const addedDocuments = useSelector(TransactionWizardSelectors.getStep3).reduxDocuments;
  const dispatch = useDispatch();

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsPinned(false);
          } else {
            setIsPinned(true);
          }
        });
      },
      {
        threshold: 1,
      },
    );

    if (buttonRef.current) {
      observer.observe(buttonRef.current);
    }

    return () => {
      observer.disconnect();
    };
  }, []);

  const { methods, ReactHookForm } = useYupForm({
    defaultValues: currentNewValues,
    schema: validationSchema,
    enableReinitialize: true,
  });

  const onSubmit = (values: Yup.InferType<typeof validationSchema>) => {
    const newAppointment: Omit<ReduxAppointment, 'tempId'> = {
      ...values,
      justCreated: true,
    };
    if (appointment) {
      dispatch(
        TransactionWizardAction.editStepElement('step4', {
          ...newAppointment,
          tempId: appointment.tempId,
        }),
      );
    } else {
      dispatch(
        TransactionWizardAction.addStepElement('step4', {
          ...newAppointment,
          tempId: uuidv4(),
        }),
      );

      const initValues = getAppointmentInitialValues();
      // setAutoGenShippingLabel(true);
      setCurrentNewValues(initValues);
      methods.reset(initValues);
    }
    onDone?.();
  };

  useEffect(() => {
    setIsFormDirty(methods.formState.isDirty);
  }, [methods.formState, setIsFormDirty]);

  useEffect(() => {
    prevIndexRef.current = currentIndexRef.current;
    currentIndexRef.current = selectedAppointmentIndex;

    if (prevIndexRef.current === -1) {
      setCurrentNewValues(methods.getValues());
    }
  }, [selectedAppointmentIndex, methods.getValues, methods]);

  useEffect(() => {
    if (appointment) {
      methods.reset(appointment);
    } else {
      methods.reset(currentNewValues);
    }
  }, [appointment, currentNewValues, methods.reset]);

  useEffect(() => {
    const currentValue = methods.getValues('duration');
    let durationForDisplay = currentValue || 'Loading...';
    if (durationInMinutes) {
      durationForDisplay = `${durationInMinutes / 3600}h`;
    }

    methods.setValue('duration', durationForDisplay);
  }, [durationInMinutes, methods, selectedAppointmentIndex]);

  const selectedSignatories = useMemo(() => {
    const selectedReduxSignatories = reduxSignatories.filter((signatory) => signatory.isSelected);
    return [...selectedReduxSignatories, ...dbSelectedSignatories];
  }, [reduxSignatories, dbSelectedSignatories]);

  const signatoryFormFields = useMemo(
    (): InputProps[] => [
      {
        label: 'Signatories',
        name: 'signatoryIds',
        type: INPUT_TYPE.SELECT,
        inputSettings: { mode: 'multiple' },
        inputOptions: selectedSignatories?.map((signatory) => ({
          label: getFullName(signatory),
          value: (signatory as IUser)?.id || signatory?.email, // no id found = redux signatories => the id will be retrieved later
        })),
      },
    ],
    [selectedSignatories],
  );

  const dateFormFields = useMemo((): InputProps[] => {
    return [
      {
        // Don't use duration, it's a readonly field
        label: 'Duration',
        name: 'duration',
        type: INPUT_TYPE.TEXT,
        disabled: true,
        sideFields: [
          {
            label: 'Date',
            name: 'date',
            type: INPUT_TYPE.DATE_PICKER,
            inputSettings: {
              disabledPastDate: true,
            },
            size: 8,
          },
          {
            label: 'Time',
            name: 'signedTime',
            type: INPUT_TYPE.TIME_PICKER,
            size: 8,
          },
        ],
      },
    ];
  }, []);

  const watchAutoGenShippingLabel = methods.watch('autoGenShippingLabel');

  const shippingLabelFormFields = useMemo(
    (): InputProps[] => [
      // FIXME: temporary hide the option to change autoGenShippingLabel, hardcoded it as false, we might need to implement it in the future
      // {
      //   name: 'autoGenShippingLabel',
      //   label: 'Autogenerate Return Shipping Label',
      //   type: INPUT_TYPE.SWITCH,
      //   labelType: LABEL_TYPE.right,
      //   onChange: (v: boolean) => {
      //     formik.setFieldValue('autoGenShippingLabel', v);
      //   },
      // },
      watchAutoGenShippingLabel
        ? {
            name: 'shippingServiceType',
            label: 'Shipping Service Type',
            type: INPUT_TYPE.SELECT,
            inputOptions: Object.entries(ShippingServiceType).map(([k, v]) => ({ value: k, label: v })),
          }
        : {
            name: 'labelFiles',
            label: 'Return Document Label',
            type: INPUT_TYPE.FILE,
            inputSettings: { singleFileOnly: true },
          },
    ],
    [watchAutoGenShippingLabel],
  );

  const documentFormFields = useMemo(
    (): InputProps[] => [
      {
        label: 'Documents',
        name: 'fileIds',
        type: INPUT_TYPE.SELECT,
        inputSettings: { mode: 'multiple' },
        inputOptions: addedDocuments?.map((file) => ({
          label: file.files[0].name,
          value: file.files[0].uid,
        })),
      },
    ],
    [addedDocuments],
  );

  return (
    <StyledForm>
      <ReactHookForm onSubmit={onSubmit}>
        <InputFieldsGenerator formFields={signatoryFormFields} />
        <InputFieldsGenerator formFields={dateFormFields} />
        <InputFieldsGenerator formFields={addressFormFields} />
        <InputFieldsGenerator formFields={documentFormFields} />
        <InputFieldsGenerator formFields={shippingLabelFormFields} />
        {/* since the parent padding is 6, we must set the negative margin to be 5 in this case so that it will create a pretty
          small space between them for intersection to happen */}
        <div ref={buttonRef} className={classNames('sticky -bottom-7 bg-transparent -mb-5 pb-5 inline-block')}>
          <ButtonWithSpinner
            disabled={appointment && !methods.formState.isDirty}
            width='auto'
            spinnerColor='#038fde'
            bgColor='white'
            buttonType='ghost'
            htmlType='submit'
            className={classNames('!text-primary !border-primary !border !ml-4 !mt-2 !transition-all', {
              '!shadow-xl !-translate-y-1': isSubmitButtonPinned,
            })}>
            {appointment ? 'Save changes' : 'Add Appointment'}
          </ButtonWithSpinner>
        </div>
      </ReactHookForm>
    </StyledForm>
  );
};
export default AppointmentDetail;
