import { useMutation } from '@apollo/client';
import React, { useState } from 'react';
import { UPDATE_USER } from 'services/graphql/mutations/users';
import { GET_SINGLE_USER } from 'services/graphql/queries/user.query';
import type { InputProps, ITabProps } from 'types/profile';
import { defaultNotification } from 'utils';
import * as Yup from 'yup';

import UpdateProfileFormTemplate from './UpdateProfileFormTemplate';

const companySchema = {
  company: Yup.string().required('Required'),
};

const Company: React.FC<ITabProps> = ({
  user,
  refetchUserData,
  hideSaveButton,
  btnContainerQuerySelector,
  submitButtonLabel,
}) => {
  const [submitButtonLoading, setSubmitButtonLoading] = useState(false);

  const formFields: InputProps[] = [{ label: 'Company', name: 'company', defaultValue: user.company?.name }];
  const [updateUser] = useMutation(UPDATE_USER, {
    refetchQueries: [
      {
        query: GET_SINGLE_USER,
        variables: {
          id: user.id,
        },
      },
    ],
  });

  const onSubmit = async (v: { company: string }) => {
    setSubmitButtonLoading(true);
    try {
      await updateUser({
        variables: {
          filter: { id: user.id },
          updatedDoc: { company: { name: v.company } },
        },
      });
      defaultNotification({ success: 'Update profile successfully!' });
    } catch (err) {
      defaultNotification({ success: 'Update failed! Please try again.' });
    } finally {
      setSubmitButtonLoading(false);
    }
  };

  return (
    <UpdateProfileFormTemplate
      refetchUserData={refetchUserData}
      hideSaveButton={hideSaveButton}
      validation={companySchema}
      onSubmit={onSubmit}
      name='generalInformation'
      userData={user}
      initialFields={formFields}
      submitButtonLabel={submitButtonLabel}
      btnContainerQuerySelector={btnContainerQuerySelector}
      loading={submitButtonLoading}
    />
  );
};

export default React.memo(Company);
