import { useMutation } from '@apollo/client';
import { notification } from 'antd';
import get from 'lodash/get';
import React, { useState } from 'react';
import { CREATE_CONTACTS, DELETE_CONTACTS, UPDATE_CONTACTS } from 'services/graphql/mutations/contacts';
import type { IDataForMutations, ITabProps } from 'types/profile';
import type { IContactType } from 'types/user';
import { checkExist, generateContactsInputFieldsProps } from 'utils';

import WithAddableInputFormTemplate from '../WithAddableInputFormTemplate';
import type { INewInitialFieldsProps } from '../WithAddableInputFormTemplate/types';
import { convertToCorrectFormatData, getDataForMutations } from './helpers';

const Contacts: React.FC<ITabProps> = ({
  user,
  refetchUserData,
  hideSaveButton,
  submitButtonLabel,
  btnContainerQuerySelector,
  onSubmit,
}) => {
  const { contacts } = user;
  const [loading, setLoading] = useState<boolean>(false);

  const contactsInputProps = generateContactsInputFieldsProps(user.contacts);
  const contactsInputFields: INewInitialFieldsProps = get(contactsInputProps, 'inputFieldProps', {});
  const contactsSchema = get(contactsInputProps, 'validationSchema', {});

  const [updateContacts] = useMutation(UPDATE_CONTACTS);
  const [createContacts] = useMutation(CREATE_CONTACTS);
  const [deleteContacts] = useMutation(DELETE_CONTACTS);

  // call mutations
  const updateDataFunction = async (contactForMutations: IDataForMutations<IContactType>) => {
    // CONTACTS MUTATION
    const {
      updateFilter: contactUpdateFilter,
      updatedValue: contactUpdatedValue,
      newData: contactNewData,
      deleteFilter: contactDeleteFilter,
    } = contactForMutations;
    try {
      if (contactDeleteFilter && contactDeleteFilter.length > 0) {
        await deleteContacts({
          variables: {
            id: contactDeleteFilter,
          },
        });
      }

      if (contactUpdateFilter.length > 0 && contactUpdatedValue.length > 0) {
        await updateContacts({
          variables: {
            filter: contactUpdateFilter,
            updatedDoc: contactUpdatedValue,
          },
        });
      }
      if (contactNewData.length > 0) {
        await createContacts({
          variables: {
            doc: contactNewData.map((c) => {
              return {
                ...c,
                userId: user.id,
              };
            }),
          },
        });
      }

      console.log('updated contacts');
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
    const extractOtherTypes = submittedValues['contacts-type'];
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
    const submittedContactsInfo = convertToCorrectFormatData(submittedValues, 'contacts');
    const contactDataForMutations = getDataForMutations(contacts, submittedContactsInfo, 'number', { user: user.id });
    // eslint-disable-next-line consistent-return
    return updateDataFunction(contactDataForMutations);
  };

  return (
    <div className=''>
      <WithAddableInputFormTemplate
        loading={loading}
        name='contacts'
        userData={user}
        hideSaveButton={hideSaveButton}
        validation={contactsSchema}
        initialFields={[contactsInputFields]}
        onSubmit={onSubmit || onSubmitForm}
        btnContainerQuerySelector={btnContainerQuerySelector}
        submitButtonLabel={submitButtonLabel}
        draggable
      />
    </div>
  );
};

export default React.memo(Contacts);
