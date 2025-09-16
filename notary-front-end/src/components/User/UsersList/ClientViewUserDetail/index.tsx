import ButtonWithSpinner from 'components/common/ButtonWithSpinner';
import DefaultModal from 'components/common/DefaultModal';
import InputFieldsGenerator from 'components/InputFieldsGenerator';
import type { DataFieldProps, InputProps } from 'components/InputFieldsGenerator/types';
import React, { useCallback, useState } from 'react';
import { INPUT_TYPE } from 'types/input';
import type { ILocation } from 'types/location';
import type { IUser } from 'types/user';

// import UserForm from '../../CreateUserModal/components/CreateUserByAdminForm';
const ClientViewUserDetail: React.FC<{ user?: IUser }> = ({ user }) => {
  const locations: ILocation[] = [];
  const [modalVisible, setModalVisible] = useState(false);
  const userDetailsProps: DataFieldProps[] = [
    {
      label: 'First Name',
      value: user?.firstName,
    },
    {
      label: 'Last Name',
      value: user?.lastName,
    },
    {
      label: 'Email',
      value: user?.email,
    },
    {
      label: 'Phone Numbers',
      value: user?.contacts.map(({ id, number }) => <div key={id || number}>{number}</div>),
    },
  ];

  const locationInputProps: InputProps[] = locations?.map((location) => ({
    label: location.name,
    name: location.id || '',
    type: INPUT_TYPE.RADIO,
    defaultValue: 'none',
    style: { marginBottom: 15 },
    inputSettings: { buttonStyle: 'solid' },
    inputOptions: [
      {
        label: 'None',
        value: 'none',
      },
      {
        label: 'Employee',
        value: 'employee',
      },
      {
        label: 'Location Admin',
        value: 'locationAdmin',
      },
    ],
  }));

  const onCloseModal = useCallback(() => {
    setModalVisible(false);
  }, []);

  const onTriggerModal = useCallback(() => {
    setModalVisible(true);
  }, []);

  // const userFormInitialValues = useMemo(() => {
  //   const locationInitValues = user?.company?.locations?.reduce((acc, location) => {
  //     const userLocationProp = location.usersLocations;
  //     if (!userLocationProp) return acc;
  //     acc[userLocationProp?.[0].id] = userLocationProp?.[0].manageUsersPermission;
  //     return acc;
  //   }, {} as Record<string, boolean>);
  //   return {
  //     firstName: user?.firstName,
  //     lastName: user?.lastName,
  //     email: user?.email,
  //     phone: user?.contacts[0].number,
  //     ...locationInitValues,
  //   };
  // }, [user]);

  return (
    <>
      <DefaultModal props={{ title: 'Edit User', visible: modalVisible, onCancel: onCloseModal }}>
        {/* <UserForm onCloseModal={onCloseModal} formInitialValues={userFormInitialValues} /> */}
        <div />
      </DefaultModal>
      <div className='client-view-user-detail'>
        <div>
          <div className='title'>
            {user?.firstName} {user?.lastName}
          </div>
          <div>
            <ButtonWithSpinner onClick={onTriggerModal}>Edit</ButtonWithSpinner>
          </div>
        </div>
        <InputFieldsGenerator dataFields={userDetailsProps} />
        <InputFieldsGenerator formFields={locationInputProps} />
      </div>
    </>
  );
};

export default ClientViewUserDetail;
