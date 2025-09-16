import { useMutation } from '@apollo/client';
import CommonCompanyForm from 'components/CommonCompanyForm';
import type { InputProps } from 'components/InputFieldsGenerator/types';
import usStates from 'constants/usStates';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import React from 'react';
import { UPDATE_COMPANY } from 'services/graphql/mutations/company';
import type { ICompanyTabProps } from 'types/company';
import { INPUT_TYPE } from 'types/input';
import type { IAddress } from 'types/transaction';
import * as Yup from 'yup';

const addressValidation = {
  address1: Yup.string().max(75, 'Maximum length is 75').required('Required'),
  address2: Yup.string().max(46, 'Maximum length is 46').notRequired(),
  city: Yup.string().max(50, 'Maximum length is 50').required('Required'),
  state: Yup.string().nullable().required('Required'),
  zip: Yup.string()
    .matches(/(^\d{5}$)|(^\d{9}$)|(^\d{5}-\d{4}$)/, 'Wrong format')
    .required('Required'),
};

const formFields: InputProps[] = [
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
        label: 'State',
        name: 'state',
        type: INPUT_TYPE.SELECT,
        inputOptions: Object.entries(usStates).map(([code, name]) => ({ label: name, value: code })),
        size: 12,
      },
    ],
  },
];

const Address: React.FC<ICompanyTabProps> = ({ company, refetchCompanyData, btnContainerQuerySelector }) => {
  const [updateCompany, { loading }] = useMutation(UPDATE_COMPANY);
  const companyId = useCurrentLoggedInUser().company?.id;

  const callUpdateCompany = async (v: IAddress) => {
    try {
      await updateCompany({
        variables: {
          filter: { id: companyId },
          updatedDoc: { address: v },
        },
      });
      refetchCompanyData?.();
    } catch (err) {
      console.log('ERROR', err);
    }
  };

  return (
    <div className='address'>
      <CommonCompanyForm
        inputProps={formFields}
        initData={company?.address}
        loading={loading}
        updateCompany={callUpdateCompany}
        callbackOnSaveSuccess={refetchCompanyData}
        validationObject={addressValidation}
        btnContainerQuerySelector={btnContainerQuerySelector}
      />
      {/* <UpdateProfileFormTemplate
      refetchUserData={refetchUserData}
      validation={AddressSchema}
      name='address'
      hideSaveButton={hideSaveButton}
      userData={user}
      initialFields={formFields}
      btnContainerQuerySelector={btnContainerQuerySelector}
      submitButtonLabel={submitButtonLabel}
    /> */}
    </div>
  );
};

export default React.memo(Address);
