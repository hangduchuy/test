import { CheckCircleFilled, EditOutlined, WarningFilled } from '@ant-design/icons';
import { Col, Row, Tabs } from 'antd';
import NotaryPriceChangeInput from 'components/AppointmentCommon/NotaryPriceChangeInput';
import { CancelButton, ConfirmButton } from 'components/common/DefaultFormButton';
import DefaultModal from 'components/common/DefaultModal';
import type { ICompactSignatory } from 'components/CreateTransactionWizard/types';
import InputFieldsGenerator from 'components/InputFieldsGenerator';
import type { InputProps } from 'components/InputFieldsGenerator/types';
import AppointmentSignatoryCreation from 'components/Transaction/TransactionDetailTab/TransactionForm/Appointment/AppointmentSignatoryCreation';
import { generateServiceTypeAndTransactionTypeOptions } from 'components/TransactionForm/helpers';
import breakpoints from 'constants/breakpoints';
import { FORMAT_DATE, FORMAT_DATE_TIME, FORMAT_DATE_TIME_US_FOR_DISPLAY } from 'constants/days';
import deviceSizes from 'constants/deviceSizes';
import { ERRORS } from 'constants/notify';
import { usStatesSelectOptions } from 'constants/usStates';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import useWindowSize from 'hooks/useWindowSize';
import { useYupForm } from 'hooks/useYupForm';
import moment from 'moment';
import type { FormEvent } from 'react';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ICreateAppointmentInput, IUpdateAppointmentInput } from 'services/graphql/_generated_/hooks-types';
import {
  ScheduledNotaryType,
  useCreateAppointmentMutation,
  useUpdateAppointmentMutation,
} from 'services/graphql/_generated_/hooks-types';
import type { IAppointmentState } from 'types/appointments';
import type { GeneralFunction } from 'types/common';
import { INPUT_TYPE } from 'types/input';
import type { IService, ITransactionType } from 'types/services';
import { ModalTypeEnum } from 'types/transaction';
import { defaultNotification, formatCurrency, getFormattedDate } from 'utils';
import type * as Yup from 'yup';

import { appointmentSchema } from './helper';

const { TabPane } = Tabs;
const CreateAppointmentSignatory: React.FC<{
  data?: IAppointmentState;
  modalType?: string;
  serviceTypesData?: IService[];
  refetchAppointmentData?: GeneralFunction;
  closeAppointmentModal?: GeneralFunction;
  visible?: boolean;
}> = ({ data, modalType, serviceTypesData, refetchAppointmentData, closeAppointmentModal, visible = false }) => {
  const [selectedTransactionTypeState, setSelectedTransactionTypeState] = useState<ITransactionType>();
  const [isChangeNotaryPrice, setIsChangeNotaryPrice] = useState<boolean>(false);
  const [notaryPrice, setNotaryPrice] = useState<number>(0);
  const [assignedSignatories, setAssignedSignatories] = useState<ICompactSignatory[]>([]);
  const { isMobile } = useWindowSize(deviceSizes.numbers.md);
  const currentUser = useCurrentLoggedInUser();
  const [updateAppointment] = useUpdateAppointmentMutation();
  const [createAppointment, { loading: createAppointmentLoading }] = useCreateAppointmentMutation();
  const { t } = useTranslation();

  const isAddModal = modalType === ModalTypeEnum.ADD_NOTARY_APPOINTMENT;
  const modalMainText = isAddModal ? 'Add Appointment' : 'Edit Appointment';
  const isExistAssignSignatory = assignedSignatories.length > 0;

  const notaryOriginPrice =
    data?.mainPrice?.notaryInPersonOffer ?? selectedTransactionTypeState?.defaultPrice?.notaryGetInPerson ?? 0;
  const transactionTypesData = serviceTypesData?.map((item) => item.transactionTypesByClientCompany)?.flat();
  const serviceAndTransactionTypeDataSelectOptions = generateServiceTypeAndTransactionTypeOptions(
    serviceTypesData || [],
  );

  useEffect(() => {
    if (data) {
      setAssignedSignatories(data.assignedSignatories || []);
      setSelectedTransactionTypeState(data?.signatoryTransactionType as ITransactionType);
    } else {
      setAssignedSignatories([currentUser as any]);
    }
  }, [data]);

  const callCreateAppointmentMutation = async (input: ICreateAppointmentInput) => {
    try {
      await createAppointment({
        variables: {
          input,
        },
      });
      defaultNotification({ success: 'Create appointment successfully!' });
      refetchAppointmentData?.();
      setAssignedSignatories([]);
    } catch (err) {
      defaultNotification({ failure: ERRORS.DEFAULT_MUTATION_ERROR });
    }
  };
  const callUpdateAppointmentMutation = async (input: IUpdateAppointmentInput) => {
    try {
      await updateAppointment({
        variables: {
          input,
        },
      });
      defaultNotification({ success: 'Update appointment successfully!' });
      refetchAppointmentData?.();
      setAssignedSignatories([]);
    } catch (err) {
      defaultNotification({ failure: ERRORS.DEFAULT_MUTATION_ERROR });
    }
  };

  const { methods, ReactHookForm } = useYupForm({
    defaultValues: {},
    schema: appointmentSchema,
  });

  const handleSubmit = (values: Yup.InferType<typeof appointmentSchema>) => {
    if (!isExistAssignSignatory) return;

    if (!selectedTransactionTypeState) {
      defaultNotification({ failure: 'Please select a transaction type.' });
      return;
    }

    const {
      signatoryTransactionType,
      zip: inputZip,
      signedTime,
      address1: inputAddress1,
      address2: inputAddress2,
      city: inputCity,
      state: inputState,
      longtitude,
      latitude,
      duration,
      ...appointmentInputValues
    } = values;
    const [appointmentDate] = getFormattedDate(values.date);
    const convertedAppointmentDate = moment(appointmentDate).format(FORMAT_DATE);
    const appointmentNewDate = moment(`${convertedAppointmentDate} ${signedTime}`, FORMAT_DATE_TIME).toISOString();

    const input: ICreateAppointmentInput = {
      ...appointmentInputValues,
      isSignatoryCreated: true,
      signatoryIds: assignedSignatories.map((signatory) => signatory.id),
      transactionTypeId: selectedTransactionTypeState.id,
      date: appointmentNewDate,
      type: ScheduledNotaryType.IN_PERSON,
      address: {
        address1: inputAddress1,
        address2: inputAddress2,
        city: inputCity,
        state: inputState,
        zip: inputZip,
        coordinate: [longtitude, latitude],
      },
      notaryOffer: notaryPrice || notaryOriginPrice,
    };

    closeAppointmentModal?.();
    if (isAddModal) {
      callCreateAppointmentMutation(input);
    } else {
      const id = data?.id || data?.key || undefined;
      if (id) {
        callUpdateAppointmentMutation({
          ...input,
          id,
        });
      }
    }
    setAssignedSignatories([]);
    methods.reset();
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    methods.handleSubmit(handleSubmit)(event);
  };

  useEffect(() => {
    if (data) {
      const { address } = data;
      const address1 = address?.address1 || '';
      const address2 = address?.address2 || '';
      const city = address?.city || '';
      const state = address?.state || '';
      const zip = address?.zip || '';
      const dateTime = moment(data.date).format(FORMAT_DATE_TIME_US_FOR_DISPLAY);
      const [dateData, signedTimeData] = dateTime.split('|');

      const values: Yup.InferType<typeof appointmentSchema> = {
        signatoryTransactionType: data.signatoryTransactionType?.name || '',
        date: dateData || '',
        signedTime: signedTimeData || '',
        address1,
        address2,
        longtitude: address?.coordinate?.[0],
        latitude: address?.coordinate?.[1],
        city,
        state,
        zip,
      };

      Object.entries(values).forEach(([key, value]) => {
        methods.setValue(key as any, value);
      });
    }
  }, [data, methods]);

  const getTransactionType = (transactionTypeId: string) => {
    let selectedTransactionTypeTemp: ITransactionType | undefined;
    if (transactionTypesData) {
      transactionTypesData.some((transactionType) => {
        if (transactionType?.id === transactionTypeId) {
          selectedTransactionTypeTemp = transactionType;
          return true;
        }
        return false;
      });
    }
    return selectedTransactionTypeTemp;
  };

  const formFields: InputProps[] = [
    {
      label: 'Transaction Type',
      name: 'signatoryTransactionType',
      type: INPUT_TYPE.TREE_SELECT,
      inputOptions: serviceAndTransactionTypeDataSelectOptions || [],
      onChange: (v: string) => {
        setSelectedTransactionTypeState(getTransactionType(v));
      },
    },
    {
      label: 'Duration',
      name: 'duration',
      type: INPUT_TYPE.TEXT_ONLY,
      value: `${(selectedTransactionTypeState?.configs?.IN_PERSON?.duration || 0) / 3600}h`,
      inputSettings: { show: true },
      sideFields: [
        {
          label: 'Date',
          name: 'date',
          type: INPUT_TYPE.DATE_PICKER,
          defaultValue: undefined,
          inputSettings: {
            disabledPastDate: true,
          },
          size: 9,
        },
        {
          label: 'Time',
          name: 'signedTime',
          type: INPUT_TYPE.TIME_PICKER,
          defaultValue: undefined,
          size: 9,
        },
      ],
    },
    {
      label: 'Address Line 1',
      name: 'address1',
      addressSuggestion: true,
      addressSuggestionSubFields: {
        address1: 'address1',
        city: 'city',
        zip: 'zip',
        state: 'state',
        longtitude: 'longtitude',
        latitude: 'latitude',
      },
    },
    { label: 'Address Line 2', name: 'address2' },
    { label: 'City', name: 'city' },
    {
      label: 'Zip',
      name: 'zip',
      sideFields: [
        { label: 'State', name: 'state', type: INPUT_TYPE.SELECT, size: 12, inputOptions: usStatesSelectOptions },
      ],
    },
  ];

  return (
    <>
      <DefaultModal
        props={{
          visible,
          title: modalMainText,
          onCancel: closeAppointmentModal,
          destroyOnClose: true,
          bodyStyle: { maxHeight: '90vh', overflow: 'hidden', paddingTop: 4 },
          width: breakpoints.md,
        }}>
        <ReactHookForm onSubmit={handleSubmit} className='gx-form-row0'>
          <Tabs defaultActiveKey='0'>
            <TabPane
              tab={
                <span>
                  {methods.formState.isValid ? (
                    <CheckCircleFilled style={{ color: 'green' }} />
                  ) : (
                    <WarningFilled style={{ color: 'red' }} />
                  )}
                  General
                </span>
              }
              style={{ maxHeight: '49vh', overflowY: 'auto', overflowX: 'hidden' }}
              key={`${0}`}>
              <InputFieldsGenerator formFields={formFields} />

              <div className='mb-3 pl-4'>
                <span className='gx-font-weight-medium'>
                  <span>System Fee per Appointment: </span>
                  {formatCurrency(selectedTransactionTypeState?.defaultPrice?.clientInPersonFee || 0)}
                </span>
              </div>
              <div
                className={`mb-3 flex pl-4  ${isMobile ? 'flex-col' : 'items-center'}`}
                style={{ paddingLeft: 16, marginBottom: 12 }}>
                <span className='gx-font-weight-medium mr-1'>Notary Price per Appointment:</span>
                {isChangeNotaryPrice ? (
                  <div className='ml-1'>
                    <NotaryPriceChangeInput
                      buttonType='text'
                      defaultValue={notaryPrice || notaryOriginPrice}
                      onCancel={() => {
                        setIsChangeNotaryPrice(false);
                      }}
                      onSave={(priceValue: number) => {
                        if (priceValue < 0) {
                          return;
                        }
                        setNotaryPrice(priceValue || notaryPrice);
                        setIsChangeNotaryPrice(false);
                      }}
                    />
                  </div>
                ) : (
                  <div>
                    <span className='gx-font-weight-medium'>{formatCurrency(notaryPrice || notaryOriginPrice)}</span>
                    {(notaryOriginPrice > 0 || notaryPrice > 0) && (
                      <EditOutlined
                        className='text-primary-color ml-2 cursor-pointer  hover:opacity-80'
                        onClick={() => {
                          setIsChangeNotaryPrice(true);
                        }}
                      />
                    )}
                  </div>
                )}
              </div>
            </TabPane>
            <TabPane
              tab={
                <span>
                  {isExistAssignSignatory ? (
                    <CheckCircleFilled style={{ color: 'green' }} />
                  ) : (
                    <WarningFilled style={{ color: 'red' }} />
                  )}
                  Signatories
                </span>
              }
              key={`${1}`}>
              <AppointmentSignatoryCreation
                assignedSignatories={assignedSignatories}
                setAssignedSignatories={setAssignedSignatories}
              />
            </TabPane>
          </Tabs>
          <Row className='mt-6'>
            <Col flex='auto'>
              <ConfirmButton
                isLoading={createAppointmentLoading}
                buttonType='primary'
                htmlType='submit'
                className='gx-mb-0'
                onClick={onSubmit}>
                Save
              </ConfirmButton>
              <CancelButton className='gx-mb-0' htmlType='button' onClick={closeAppointmentModal}>
                {t('appModule.cancel')}
              </CancelButton>
            </Col>
          </Row>
        </ReactHookForm>
      </DefaultModal>
    </>
  );
};

export default React.memo(CreateAppointmentSignatory);
