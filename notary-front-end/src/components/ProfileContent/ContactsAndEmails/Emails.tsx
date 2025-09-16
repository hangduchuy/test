import { useMutation } from '@apollo/client';
import { notification } from 'antd';
import get from 'lodash/get';
import React, { useState } from 'react';
import { CREATE_EMAIL, DELETE_EMAIL, UPDATE_EMAIL } from 'services/graphql/mutations/emails';
import type { IDataForMutations, ITabProps } from 'types/profile';
import type { IOtherEmailType } from 'types/user';
import { checkExist, generateOtherEmailsInputFieldsProps } from 'utils';

import WithAddableInputFormTemplate from '../WithAddableInputFormTemplate';
import type { INewInitialFieldsProps } from '../WithAddableInputFormTemplate/types';
import { convertToCorrectFormatData, getDataForMutations } from './helpers';

const Emails: React.FC<ITabProps> = ({
  user,
  refetchUserData,
  hideSaveButton,
  onSubmit,
  submitButtonLabel,
  btnContainerQuerySelector,
}) => {
  const { otherEmails } = user;
  const [loading, setLoading] = useState<boolean>(false);

  const otherEmailsInputProps = generateOtherEmailsInputFieldsProps(user.otherEmails);
  const otherEmailsInputFields: INewInitialFieldsProps = get(otherEmailsInputProps, 'inputFieldProps');
  const otherEmailsSchema = get(otherEmailsInputProps, 'validationSchema', {});

  const [updateOtherEmails] = useMutation(UPDATE_EMAIL);
  const [createOtherEmails] = useMutation(CREATE_EMAIL);
  const [deleteOtherEmails] = useMutation(DELETE_EMAIL);

  // call mutations
  const updateDataFunction = async (emailForMutations: IDataForMutations<IOtherEmailType>) => {
    try {
      // EMAILS MUTATION
      const {
        updateFilter: emailUpdateFilter,
        updatedValue: emailUpdatedValue,
        newData: emailNewData,
        deleteFilter: emailDeleteFilter,
      } = emailForMutations;

      if (emailDeleteFilter && emailDeleteFilter.length > 0) {
        await deleteOtherEmails({
          variables: {
            id: emailForMutations.deleteFilter,
          },
        });
      }

      if (emailUpdateFilter.length > 0 && emailUpdatedValue.length > 0) {
        await updateOtherEmails({
          variables: {
            filter: emailUpdateFilter,
            updatedDoc: emailUpdatedValue,
          },
        });
      }

      if (emailNewData.length > 0) {
        await createOtherEmails({
          variables: {
            doc: emailForMutations.newData,
          },
        });
      }

      console.log('updated emails');

      // Show notification on success or failure
      if (refetchUserData) refetchUserData();
      notification.success({
        message: 'Update profile successfully!',
        key: 'updateProfile',
        duration: 2,
      });
    } catch (err) {
      console.error(err);
      notification.error({
        message: 'Update failed! Please try again.',
        key: 'updateProfile',
        duration: 2,
      });
    } finally {
      setLoading(false);
    }
  };

  const onSubmitForm = async (submittedValues: any) => {
    const extractOtherTypes = submittedValues['otherEmails-type'];
    const [error, existType] = checkExist(extractOtherTypes);
    if (error) {
      notification.error({
        message: `Update failed! '${existType}' already exist, please try with another email type`,
        key: 'updateProfile',
        duration: 6,
      });
      return;
    }
    setLoading(true);
    const submittedEmailsInfo = convertToCorrectFormatData(submittedValues, 'otherEmails');
    const emailDataForMutations = getDataForMutations(otherEmails, submittedEmailsInfo, 'address', { user: user.id });
    // eslint-disable-next-line consistent-return
    return updateDataFunction(emailDataForMutations);
  };

  return (
    <div className=''>
      <WithAddableInputFormTemplate
        loading={loading}
        userData={user}
        name='emails'
        hideSaveButton={hideSaveButton}
        validation={otherEmailsSchema}
        initialFields={[otherEmailsInputFields]}
        onSubmit={onSubmit || onSubmitForm}
        btnContainerQuerySelector={btnContainerQuerySelector}
        submitButtonLabel={submitButtonLabel}
        draggable
      />
    </div>
  );
};

export default React.memo(Emails);
