import { CheckCircleFilled, WarningFilled } from '@ant-design/icons';
import { Col, Progress, Row, Tabs } from 'antd';
import { CancelButton, ConfirmButton } from 'components/common/DefaultFormButton';
import DefaultModal from 'components/common/DefaultModal';
import { InputComponent } from 'components/common/Input';
import type { ICheckboxPropsInCheckboxGroup } from 'components/common/Input/new/types';
import type { ICompactSignatory } from 'components/CreateTransactionWizard/types';
import InputFieldsGenerator from 'components/InputFieldsGenerator';
import type { InputProps } from 'components/InputFieldsGenerator/types';
import breakpoints from 'constants/breakpoints';
import { FORMAT_DATE_TIME_FOR_DISPLAY, FORMAT_DATE_TIME_US_FOR_DISPLAY } from 'constants/days';
import { usStatesSelectOptions } from 'constants/usStates';
import { useYupForm } from 'hooks/useYupForm';
import moment from 'moment';
import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import AuthSelectors from 'redux/auth/auth.selectors';
import { DocumentSubType, ScheduledNotaryType } from 'services/graphql/_generated_/hooks-types';
import type { IAppointmentState } from 'types/appointments';
import { ShippingServiceType } from 'types/appointments';
import type { GeneralFunction } from 'types/common';
import { INPUT_TYPE, LABEL_TYPE } from 'types/input';
import type { IAppointmentTypeWithConfigurations } from 'types/services';
import type { INotaryAppointmentInputProps, ISignatoryInputProps } from 'types/transaction';
import { ModalTypeEnum } from 'types/transaction';
import type { IUser } from 'types/user';
import { getFileViewUrl } from 'utils';
import { v4 as uuidV4 } from 'uuid';
import * as Yup from 'yup';

import AppointmentSignatoryCreation from './Appointment/AppointmentSignatoryCreation';
import type { IAppointmentModalTransaction } from './types';

const schema = Yup.object({
  labelFiles: Yup.array().when('autoGenShippingLabel', {
    is: (val: boolean) => !val,
    then: (currentSchema) => currentSchema.min(1, 'Required'),
  }),
  // type: Yup.string().required('Required'),
  // signatoryIds: Yup.array().of(Yup.string()).min(1, 'Required').required('Required'),
  date: Yup.string().required('Required'),
  signedTime: Yup.string().required('Required'),
  fileGroup: Yup.object(),
  fileIds: Yup.array(),
  duration: Yup.string().required('Required'),
  //   .matches(/^[0-9]*$/, 'Wrong format')
  //   .required('Required'),
  address1: Yup.string().required('Required'),
  address2: Yup.string(),
  notary: Yup.array().of(Yup.mixed().required('Required')),
  // address2: Yup.string().required('Required'),
  city: Yup.string().required('Required'),
  state: Yup.string().required('Required'),
  zip: Yup.string()
    .matches(/(^\d{5}$)|(^\d{9}$)|(^\d{5}-\d{4}$)/, 'Wrong format')
    .required('Required'),
  description: Yup.string(),
});

const { TabPane } = Tabs;
const AppointmentModal: React.FC<{
  filePercentageUpload?: number;
  modalType?: string;
  closeModal: GeneralFunction;
  addAppointment: (value: INotaryAppointmentInputProps, id: string) => void;
  editAppointment: (value: INotaryAppointmentInputProps, id: string) => void;
  data?: IAppointmentState;
  signatoriesData?: Record<string, ISignatoryInputProps>;
  isLoading?: boolean;
  transaction?: IAppointmentModalTransaction;
  fileUploadLoading?: boolean;
  transactionTypeConfigurations?: IAppointmentTypeWithConfigurations;
}> = ({
  modalType,
  closeModal,
  addAppointment,
  editAppointment,
  data,
  isLoading,
  transaction,
  filePercentageUpload,
  fileUploadLoading,
  transactionTypeConfigurations,
}) => {
  const [assignedSignatories, setAssignedSignatories] = useState<ICompactSignatory[]>([]);
  const [labelProvidedByClient, setLabelProvidedByClient] = useState(true);

  const { t } = useTranslation();

  const isExistAssignSignatory = assignedSignatories.length > 0;
  const documentsData = transaction?.documents?.find((doc) => doc.subType === DocumentSubType.COMMON);

  useEffect(() => {
    if (data && data.autoGenShippingLabel !== undefined) setLabelProvidedByClient(!data?.autoGenShippingLabel);
  }, [data]);

  useEffect(() => {
    if (data) {
      setAssignedSignatories(data?.assignedSignatories || []);
    }
  }, [data, modalType]);

  const checkboxProps: ICheckboxPropsInCheckboxGroup[] = useMemo(() => {
    const files = documentsData?.files || [];
    return files.map(
      (file): ICheckboxPropsInCheckboxGroup => ({
        label: `${file.name}${file.details?.description ? ` - ${file.details?.description}` : ''}`,
        name: file.id,
        value: (data?.files || []).some((af) => af.id === file.id),
      }),
    );
  }, [data, documentsData]);

  // const type = data?.type;
  // const selectedSignatoriesIds = data?.signatoryIds || [];
  // const signatories = data?.signatoryIds || [];
  // const description = data?.description || '';
  const address = data?.address;
  const address1 = address?.address1 || '';
  const address2 = address?.address2 || '';
  const city = address?.city || '';
  const state = address?.state || '';
  const zip = address?.zip || '';
  const appointmentDuration = data?.duration || transactionTypeConfigurations?.IN_PERSON?.duration || 0;
  const duration = appointmentDuration / 3600;
  const date = data?.date ? moment(data.date).format(FORMAT_DATE_TIME_US_FOR_DISPLAY) : '';
  const dateTime = date?.toString() || '';
  const [dateData = '', signedTimeData = ''] = dateTime.split('|');
  const displayDate = data?.date ? moment(data.date).format(FORMAT_DATE_TIME_FOR_DISPLAY) : '';
  const fileGroupProps: Record<string, boolean> = useMemo(() => {
    const temp: Record<string, boolean> = {};
    checkboxProps.forEach((p) => {
      temp[p.name] = p.value || false;
    });
    return temp;
  }, [checkboxProps]);
  const token = useSelector(AuthSelectors.getAccessToken);
  const notaryAppointmentInitErrors = useMemo(
    () => ({
      // type,
      date: dateData,
      signedTime: signedTimeData,
      address1,
      address2,
      longtitude: address?.coordinate?.[0],
      latitude: address?.coordinate?.[1],
      city,
      state,
      zip,
      // signatoryIds: selectedSignatoriesIds,
      // duration,
      // fileGroup: fileGroupProps,
      // description,
      // autoGenShippingLabel: !labelProvidedByClient,
      labelFiles:
        data?.labelFiles?.map((f) => ({
          uid: f.id,
          name: f.name,
          url: getFileViewUrl(f.id, token || '', f.name),
          status: 'done',
        })) || [],
      shippingServiceType: data?.shippingOptions?.serviceType || 'PRIORITY_OVERNIGHT',
    }),
    [data],
  );

  const notaryAppointmentInitValues = {
    ...notaryAppointmentInitErrors,
    autoGenShippingLabel: !labelProvidedByClient,
    fileGroup: fileGroupProps,
  };

  const formFields: InputProps[] = [
    {
      label: <span className='font-normal'>Duration:</span>,
      name: 'duration',
      type: INPUT_TYPE.TEXT,
      value: `${duration} Hour(s)`,
      inputSettings: { show: true },
      disabled: true,
      sideFields: [
        {
          label: <span className='font-normal'>Date:</span>,
          name: 'date',
          type: INPUT_TYPE.DATE_PICKER,
          defaultValue: dateData || undefined,
          inputSettings: {
            disabledPastDate: true,
          },
          size: 8,
        },
        {
          label: <span className='font-normal'>Time:</span>,
          name: 'signedTime',
          type: INPUT_TYPE.TIME_PICKER,
          defaultValue: signedTimeData || undefined,
          size: 8,
        },
      ],
    },
    {
      label: <span className='font-normal'> Address Line 1:</span>,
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
    { label: <span className='font-normal'>Address Line 2:</span>, name: 'address2' },
    { label: <span className='font-normal'>City:</span>, name: 'city' },
    {
      label: <span className='font-normal'>Zip:</span>,
      name: 'zip',
      sideFields: [
        {
          label: <span className='font-normal'>State:</span>,
          name: 'state',
          type: INPUT_TYPE.SELECT,
          size: 12,
          inputOptions: usStatesSelectOptions,
        },
      ],
    },
  ];
  // const autogenerateField: InputProps[] = [
  //   {
  //     name: 'autoGenShippingLabel',
  //     label: <span className='text-base'>Autogenerate Return Shipping Label</span>,
  //     type: INPUT_TYPE.CHECKBOX,
  //     labelType: LABEL_TYPE.inside,
  //     className: 'autogenerate-shipping-label',
  //     value: !labelProvidedByClient,
  //     onChange: (v: boolean) => {
  //       setLabelProvidedByClient(!v);
  //     },
  //     style: {
  //       flexDirection: 'row-reverse',
  //       gap: '5px',
  //       alignItems: 'center',
  //       justifyContent: 'left',
  //     },
  //   },
  // ];

  const shippingLabelFormFields: InputProps[] = useMemo(
    () =>
      labelProvidedByClient
        ? [
            {
              name: 'labelFiles',
              label: <span className='font-normal'>Return Shipping Label</span>,
              type: INPUT_TYPE.FILE,
              inputSettings: {
                accept: 'image/*, .pdf',
                uploadStyle: 'small',
                singleFileOnly: true,
              },
            },
          ]
        : [
            {
              name: 'shippingServiceType',
              label: <span className='font-normal'>Shipping Service Type:</span>,
              type: INPUT_TYPE.SELECT,
              inputOptions: Object.entries(ShippingServiceType).map(([key, valueAsLabel]) => ({
                value: key,
                label: valueAsLabel,
              })),
            },
          ],
    [labelProvidedByClient],
  );

  const onSubmit = async (values: Yup.InferType<typeof schema>) => {
    if (!isExistAssignSignatory) return;
    // temporarily remove type = RON so hardcoded type = IN PERSON here
    const finalValues = {
      ...values,
      type: ScheduledNotaryType.IN_PERSON,
      signatoryIds: assignedSignatories.map((e) => e.id),
    };
    const { fileGroup, ...submitValue } = finalValues;
    submitValue.fileIds = Object.entries(fileGroup)
      .filter(([_, isSelected]) => isSelected)
      .map(([fileId]) => fileId);

    const finalSubmitValue = {
      ...submitValue,
      notary: submitValue.notary as IUser[],
      transactionId: transaction?.id || '',
    };

    // closeModal();
    if (modalType === ModalTypeEnum.ADD_NOTARY_APPOINTMENT) {
      addAppointment(finalSubmitValue, `new_${uuidV4()}`);
    } else {
      editAppointment(finalSubmitValue, data?.id || data?.key || '');
    }
  };

  const onCancel = () => {
    closeModal();
    setAssignedSignatories([]);
  };

  const isAddAppointmentModal = modalType === ModalTypeEnum.ADD_NOTARY_APPOINTMENT;
  const isEditAppointmentModal = modalType === ModalTypeEnum.EDIT_NOTARY_APPOINTMENT;

  const { methods, ReactHookForm } = useYupForm({
    schema,
    defaultValues: notaryAppointmentInitValues,
    enableReinitialize: true,
  });

  useEffect(() => {
    Object.keys(notaryAppointmentInitErrors).forEach((key) => {
      methods.setError(key as any, {
        type: 'manual',
        message: notaryAppointmentInitErrors[key],
      });
    });
  }, [methods, notaryAppointmentInitErrors]);

  const { isValid } = methods.formState;

  return (
    <DefaultModal
      props={{
        // title: modalMainText,
        visible: isAddAppointmentModal || isEditAppointmentModal,
        destroyOnClose: true,
        onCancel,
        maskClosable: false,
        bodyStyle: { maxHeight: '90vh', overflow: 'hidden', paddingTop: 4 },
        wrapClassName: 'appointment-modal-wrapper',
        width: breakpoints.lg,
      }}>
      <ReactHookForm
        className='gx-form-row0 appointment-modal-form'
        style={{
          // This compensates for the global style ".ant-row > [class*=ant-col-]" the element would overflow by one pixel otherwise
          margin: '0 0.3px',
        }}
        onSubmit={onSubmit}>
        <div className={`${displayDate ? 'py-4' : 'py-2'} text-center text-lg font-medium text-[#2A3037]`}>
          {displayDate}
        </div>
        <Tabs defaultActiveKey='0' centered>
          <TabPane
            tab={
              <span className='px-4 font-normal'>
                {isValid ? (
                  <CheckCircleFilled style={{ color: 'green', marginRight: '6px' }} />
                ) : (
                  <WarningFilled style={{ color: 'orange', marginRight: '6px' }} />
                )}
                DETAIL
              </span>
            }
            style={{ maxHeight: '49vh', overflowY: 'auto', overflowX: 'hidden' }}
            key={`${0}`}>
            <InputFieldsGenerator formFields={formFields} />
            <div className='mt-2'>
              <InputFieldsGenerator formFields={shippingLabelFormFields} />
              {fileUploadLoading && labelProvidedByClient && (
                <div style={{ padding: '10px 16px' }}>
                  <Progress percent={filePercentageUpload} strokeColor='#038fde' />
                </div>
              )}
            </div>
            <InputComponent
              style={{ padding: '0 16px' }}
              name='fileGroup'
              label={<span className='font-normal'>Documents:</span>}
              labelStyle={{ fontWeight: 500, marginBottom: 5 }}
              labelType={LABEL_TYPE.above}
              type={INPUT_TYPE.CHECKBOX_GROUP}
              checkboxGroupProps={checkboxProps}
              inputSettings={{ noDataRender: 'No available documents' }}
            />
            {/* <InputFieldsGenerator formFields={autogenerateField} /> */}
          </TabPane>
          <TabPane
            tab={
              <span className='px-4 font-normal'>
                {isExistAssignSignatory ? (
                  <CheckCircleFilled style={{ color: 'green', marginRight: '6px' }} />
                ) : (
                  <WarningFilled style={{ color: 'orange', marginRight: '6px' }} />
                )}
                SIGNATORIES
              </span>
            }
            key={`${1}`}>
            <AppointmentSignatoryCreation
              assignedSignatories={assignedSignatories}
              setAssignedSignatories={setAssignedSignatories}
            />
          </TabPane>
        </Tabs>
        <Row>
          <Col flex='auto' className='ml-4 mt-2 flex justify-center'>
            <CancelButton className='gx-mb-0' htmlType='button' onClick={onCancel}>
              {t('appModule.cancel')}
            </CancelButton>
            <ConfirmButton
              // width='144px'
              isLoading={isLoading}
              buttonType='primary'
              htmlType='submit'
              className='gx-mb-0'>
              {isAddAppointmentModal ? 'Save' : 'Save Changes'}
            </ConfirmButton>
          </Col>
        </Row>
      </ReactHookForm>
    </DefaultModal>
  );
};

export default React.memo(AppointmentModal);
