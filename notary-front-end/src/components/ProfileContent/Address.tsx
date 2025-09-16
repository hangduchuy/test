import usStates from 'constants/usStates';
import React from 'react';
import { INPUT_TYPE } from 'types/input';
import type { InputProps, ITabProps } from 'types/profile';
import * as Yup from 'yup';

import UpdateProfileFormTemplate from './UpdateProfileFormTemplate';

const AddressSchema = {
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
      },
    ],
  },
];

const Address: React.FC<ITabProps> = ({
  user,
  refetchUserData,
  hideSaveButton,
  btnContainerQuerySelector,
  submitButtonLabel,
}) => (
  <div className='address'>
    <UpdateProfileFormTemplate
      refetchUserData={refetchUserData}
      validation={AddressSchema}
      name='address'
      hideSaveButton={hideSaveButton}
      userData={user}
      initialFields={formFields}
      btnContainerQuerySelector={btnContainerQuerySelector}
      submitButtonLabel={submitButtonLabel}
    />
  </div>
);

export default React.memo(Address);
