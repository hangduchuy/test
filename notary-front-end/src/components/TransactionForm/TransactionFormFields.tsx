import { QuestionCircleOutlined } from '@ant-design/icons';
import { Avatar, Tooltip } from 'antd';
import InputFieldsGenerator from 'components/InputFieldsGenerator';
import type { InputProps } from 'components/InputFieldsGenerator/types';
import { usStatesSelectOptions } from 'constants/usStates';
import { UseQueryGetTransactionAssigners } from 'hooks/apollo/queries/Transactions/useGetTransactionAssigners';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import React, { useEffect, useMemo } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { INPUT_TYPE, LABEL_TYPE } from 'types/input';
import type { ILocation } from 'types/location';
import type { IService } from 'types/services';
import { RoleEnum, UserStatusEnum } from 'types/user';
import { fastGetDefaultAvatarUrl, formatCurrency, getElementById, getFullName } from 'utils';
import type * as Yup from 'yup';

import { generateServiceTypeAndTransactionTypeOptions } from './helpers';
import type { ICommonTransactionFormFieldsProps, TransactionFormikValues } from './types';
import type { addressValidation, informationValidationSchema } from './validationSchema';

const TransactionFormFields: React.FC<ICommonTransactionFormFieldsProps> = ({ serviceTypesData, locations }) => {
  const currentUserMainLocation = useCurrentLoggedInUser()?.mainLocation;
  const { t } = useTranslation();
  const { data } = UseQueryGetTransactionAssigners({
    variables: {
      status: UserStatusEnum.ACTIVE,
      role: RoleEnum.CLIENT,
      mainLocationIds: [currentUserMainLocation?.id],
    },
  });
  const assigners = data?.findUserEntity.data;

  const values = useWatch<TransactionFormikValues>();
  const methods = useFormContext<TransactionFormikValues>();
  const transactionTypes = serviceTypesData?.flatMap((serviceType) => serviceType.transactionTypesByClientCompany);

  useEffect(() => {
    if (values.useDefaultLocation) {
      const defaultAddress = getElementById<ILocation>(values.location, locations)?.address;
      // methods.reset({
      //   ...values,
      //   useDefaultLocation: values.useDefaultLocation,
      //   ...defaultAddress,
      // });

      if (defaultAddress) {
        Object.keys(defaultAddress).forEach((key) => {
          methods.setValue(key as any, defaultAddress[key]);
        });
      }
    }
  }, [values.useDefaultLocation, values.location]);

  const informationFormFields: InputProps<Yup.InferType<typeof informationValidationSchema>>[] = useMemo(() => {
    return [
      {
        label: 'Require notary to upload signed documents',
        name: 'requiredScanDoc',
        type: INPUT_TYPE.CHECKBOX,
        labelType: LABEL_TYPE.right,
      },
      {
        label: 'Reference Number',
        name: 'reference',
      },
      {
        label: 'Description',
        name: 'description',
        type: INPUT_TYPE.TEXT_AREA,
      },
      {
        label: 'Assigned to',
        name: 'assigners',
        type: INPUT_TYPE.SELECT,
        inputSettings: { mode: 'multiple', optionLabelProp: 'renderselectedoption' },
        inputOptions: assigners?.map(
          (assigner) =>
            ({
              label: (
                <div>
                  <Avatar src={fastGetDefaultAvatarUrl(assigner)} />
                  <span className='ml-2'>{getFullName(assigner)}</span>
                </div>
              ),
              value: assigner?.id,
              // spell it as lowercase to avoid complains from console
              renderselectedoption: getFullName(assigner),
            }) as any,
        ),
      },
    ];
  }, [assigners]);

  // separate it due to performance reason since it depends values.transactionType
  const transactionTypeFields = useMemo(() => {
    const serviceAndTransactionTypeDataSelectOptions = generateServiceTypeAndTransactionTypeOptions(
      (serviceTypesData as IService[]) || [],
    );

    return [
      {
        label: 'Transaction Type',
        name: 'transactionType',
        type: INPUT_TYPE.TREE_SELECT,
        inputOptions: serviceAndTransactionTypeDataSelectOptions || [],
        onChange: (value: string) => {
          const transactionType = getElementById(value, transactionTypes);
          // setSelectedTransactionType(transactionType);

          const notaryOffer = transactionType?.defaultPrice?.notaryGetInPerson;
          const systemFee = transactionType?.defaultPrice?.clientInPersonFee || 0;
          if (notaryOffer && systemFee) {
            const newValues = {
              transactionType: value,
              notaryOffer,
              brokerPrice: systemFee,
            };

            Object.keys(newValues).forEach((key) => {
              methods.setValue(key as any, newValues[key]);
            });
          }
        },
      },
      {
        label: (
          <>
            <span className='mr-1'>Initial Notary Offer</span>
            <Tooltip title={t('question.notaryOffer')}>
              <QuestionCircleOutlined
                style={{
                  color: '#f4a200',
                  cursor: 'default',
                }}
              />
            </Tooltip>
          </>
        ),
        name: 'notaryOffer',
        inputSettings: {
          prefix: '$',
          addonAfter: '/Appointment',
        },
        disabled: !values.transactionType,
      },
    ];
  }, [t, methods, serviceTypesData, transactionTypes, values.transactionType]);

  const addressFormFields: InputProps<Yup.InferType<typeof addressValidation>>[] = useMemo(
    () => [
      {
        name: 'useDefaultLocation',
        label: 'Use Default Location',
        type: INPUT_TYPE.CHECKBOX,
        labelType: LABEL_TYPE.right,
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
        },
        disabled: values.useDefaultLocation,
      },
      { label: 'Address Line 2', name: 'address2', disabled: values.useDefaultLocation },
      { label: 'City', name: 'city', disabled: values.useDefaultLocation },
      {
        label: 'Zip code',
        name: 'zip',
        sideFields: [
          {
            size: 12,
            label: 'State',
            name: 'state',
            type: INPUT_TYPE.SELECT,
            disabled: values.useDefaultLocation,
            inputOptions: usStatesSelectOptions,
          },
        ],
        disabled: values.useDefaultLocation,
      },
    ],
    [values.useDefaultLocation],
  );

  const locationFields = useMemo(
    () => [
      {
        label: 'Location',
        name: 'location',
        type: INPUT_TYPE.SELECT,
        inputOptions: locations?.map((location) => ({
          label: location.name,
          value: location.id,
        })),
      },
    ],
    [locations],
  );
  const headerClassNames = 'text-base font-normal text-paragraph mb-4 pl-4';
  return (
    <div className='grid auto-rows-auto gap-6 md:grid-cols-2 md:gap-0 '>
      <div>
        <h3 className={headerClassNames}>Information</h3>
        <InputFieldsGenerator formFields={informationFormFields} />
        <InputFieldsGenerator formFields={transactionTypeFields} />
        <p className='my-2 px-4 text-sm'>
          <span className='text-paragraph'>Platform Fee:</span> {formatCurrency(values?.brokerPrice || 0)} per
          appointment
        </p>
      </div>
      <div>
        <div className='mb-2' id='asd'>
          <InputFieldsGenerator formFields={locationFields} />
        </div>
        <h3 className={headerClassNames}>Completed Document Return Address</h3>
        <InputFieldsGenerator formFields={addressFormFields} />
      </div>
    </div>
  );
};

export default TransactionFormFields;
