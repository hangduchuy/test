import { useMutation } from '@apollo/client';
import { notification } from 'antd';
import WithAddableInputFormTemplate from 'components/ProfileContent/WithAddableInputFormTemplate';
import type { INewInitialFieldsProps } from 'components/ProfileContent/WithAddableInputFormTemplate/types';
import { usStatesSelectOptions } from 'constants/usStates';
import get from 'lodash/get';
import React, { useMemo } from 'react';
import { UPDATE_USER } from 'services/graphql/mutations/users';
import type { GeneralFunction } from 'types/common';
import { INPUT_TYPE } from 'types/input';
import type { IContactType, IOtherEmailType } from 'types/user';
import { generateContactsInputFieldsProps, generateOtherEmailsInputFieldsProps } from 'utils';
import * as Yup from 'yup';

import type { IUserWizardFormProps } from './types';

const GeneralInformationWizard: React.FC<IUserWizardFormProps> = ({
  userInfo,
  buttonLabel,
  onClickNext,
  isActive,
  btnContainerQuerySelector,
  refetch,
}) => {
  const otherEmailsInputProps = userInfo ? generateOtherEmailsInputFieldsProps(userInfo.otherEmails) : {};
  const contactsInputProps = userInfo ? generateContactsInputFieldsProps(userInfo.contacts) : {};

  const otherEmailsInputFields = get(otherEmailsInputProps, 'inputFieldProps', {}) as INewInitialFieldsProps;
  const otherEmailsSchema = get(otherEmailsInputProps, 'validationSchema', {});

  const contactsInputFields = get(contactsInputProps, 'inputFieldProps', {}) as INewInitialFieldsProps;
  const contactsSchema = get(contactsInputProps, 'validationSchema', {});

  const [updateUserMutation, { loading }] = useMutation(UPDATE_USER);

  const addressSchema = {
    address1: Yup.string().max(75, 'Maximum length is 75').required('Required'),
    address2: Yup.string().max(46, 'Maximum length is 46').notRequired(),
    city: Yup.string().max(50, 'Maximum length is 50').required('Required'),
    state: Yup.string().nullable().required('Required'),
    zip: Yup.string()
      .matches(/(^\d{5}$)|(^\d{9}$)|(^\d{5}-\d{4}$)/, 'Wrong format')
      .required('Required'),
  };

  const validationSchema = {
    ...otherEmailsSchema,
    ...contactsSchema,
    ...addressSchema,
  };

  const inputFields: INewInitialFieldsProps[] = [
    {
      ...otherEmailsInputFields,
      sectionTitle: 'Emails',
      sizes: [12, 12],
      draggable: false,
    },
    {
      ...contactsInputFields,
      sectionTitle: 'Phone Numbers',
      sizes: [6, 6, 12],
      draggable: false,
    },
    {
      sectionTitle: 'Address',
      inputProps: [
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
        },
        { label: 'Address Line 2', name: 'address2' },
        { label: 'City', name: 'city' },
        {
          label: 'Zip code',
          name: 'zip',
          sideFields: [
            {
              size: 12,
              label: 'State',
              name: 'state',
              type: INPUT_TYPE.SELECT,
              inputOptions: usStatesSelectOptions,
            },
          ],
        },
      ],
    },
  ];

  const { contacts, otherEmails } = useMemo(() => userInfo, [userInfo]);

  const updateUser = async (v: any, callbackOnSuccess?: GeneralFunction) => {
    const otherEmailsNew = v?.['otherEmails-address']?.reduce(
      (acc: IOtherEmailType[], email: string, index: number) => {
        if (!email) return acc;
        const priority = index - 1; // otherEmails: [empty, OtherEMail1, otherEmail2,...] => due to "email" field different from 'otherEmails'
        acc.push({
          address: email,
          type: v?.['otherEmails-type']?.[index] || '',
          id: otherEmails[priority]?.id || undefined,
          priority,
        });
        return acc;
      },
      [],
    );

    const contactsNew = v?.['contacts-number']?.reduce((acc: IContactType[], contact: string, index: number) => {
      if (!contact) return acc;
      acc.push({
        number: contact,
        type: v?.['contacts-type']?.[index] || '',
        numberType: v?.['contacts-numberType']?.[index] || '',
        id: contacts[index]?.id || undefined,
        priority: index,
      });
      return acc;
    }, []);
    const { firstName, lastName, city, address1, address2, state, zip } = v;

    const updatedDoc = {
      firstName,
      lastName,
      city,
      address1,
      address2,
      state,
      zip,
      emailInputs: otherEmailsNew,
      contactInputs: contactsNew,
    };
    try {
      await updateUserMutation({
        variables: {
          updatedDoc,
          filter: { id: userInfo.id },
        },
      });
      callbackOnSuccess?.();
      refetch?.();
    } catch (err) {
      notification.error({ message: 'Update failed! Please try again.', duration: 2 });
    }
  };

  const onSubmit = (v: any) => {
    updateUser(v, onClickNext);
  };

  // const companyField: INewInitalFieldsProps[] = [
  //   {
  //     sectionTitle: 'Company',
  //     labelProps: ['Company Name'],
  //     inputProps: [
  //       {
  //         name: 'company',
  //         defaultValue: userInfo.company?.name || '',
  //         disabled: true,
  //       },
  //     ],
  //   },
  // ];

  return (
    <WithAddableInputFormTemplate
      initialFields={inputFields}
      userData={userInfo}
      validation={validationSchema}
      onSubmit={onSubmit}
      submitButtonLabel={buttonLabel}
      btnContainerQuerySelector={btnContainerQuerySelector}
      hideSaveButton={!isActive}
      showNotificationOnSuccess={false}
      refetchUserData={refetch}
      loading={loading}
    />
  );
};

export default React.memo(GeneralInformationWizard);
