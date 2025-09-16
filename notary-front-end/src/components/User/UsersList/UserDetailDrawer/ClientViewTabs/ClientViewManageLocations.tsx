// import { useMutation } from '@apollo/client';
import { useMutation } from '@apollo/client';
import CircularProgress from 'components/CircularProgress';
import TabLayout from 'components/TabLayout';
import { useUserFormPropsByLocationAdmin } from 'components/User/CreateUserModal/components/hooks';
import UserFormLocationAssign from 'components/User/UserForm/FromClientView/UserFormLocationAssign';
import deviceSizes from 'constants/deviceSizes';
import React, { useState } from 'react';
import { DELETE_USERS_LOCATIONS, UPDATE_CREATE_USERS_LOCATION } from 'services/graphql/mutations/location';
// import { UPDATE_USER } from 'services/graphql/mutations/users';
import { LocationRole } from 'types/location';
import type { ITabDetailCommonProps } from 'types/UserTable';
import { defaultNotification } from 'utils';

const ClientViewManageLocations: React.FC<ITabDetailCommonProps> = ({ user, refetchUserData }) => {
  const [inputValues, setInputValues] = useState<Record<string, any>>({});
  const [createUpdateUsersLocations] = useMutation(UPDATE_CREATE_USERS_LOCATION);
  const [deleteUsersLocations] = useMutation(DELETE_USERS_LOCATIONS);
  const { locations, selectedLocations, firstLoading, fetchByQuery, fetchNextPageData, submitLoading } =
    useUserFormPropsByLocationAdmin({ extraInputValues: inputValues });

  const callDeleteUsersLocationsMutation = async (ids: string[]) => {
    try {
      await deleteUsersLocations({
        variables: {
          ids,
        },
      });
      refetchUserData?.();
    } catch (err) {
      console.log(err);
    }
  };

  const callUpdateUsersLocationsMutation = async (filters: any[], updatedDocs: any[]) => {
    try {
      await createUpdateUsersLocations({
        variables: {
          filters,
          updatedDocs,
        },
      });
      defaultNotification({ success: 'Assign Location Role successfully!' });
      refetchUserData?.();
    } catch (err) {
      console.log(err);
      defaultNotification({ failure: true });
    }
  };

  const onSubmit = async () => {
    const filters: { user: string; location: string }[] = [];
    const originUsersLocationsWithLocationIds =
      user?.usersLocations?.reduce((acc, uL) => {
        if (uL.id && uL.location?.id) acc[uL.location.id] = uL.id;
        return acc;
      }, {} as Record<string, string>) || {};
    const updatedDocs = Object.entries(inputValues).map(([locationId, locationRole]) => {
      filters.push({ user: user.id, location: locationId });
      // delete the key-value pair that has location id in inputValues;
      delete originUsersLocationsWithLocationIds[locationId];
      return {
        manageUsersPermission: locationRole === LocationRole.LOCATION_ADMIN,
        manageLocationsPermission: false,
        clientPermission: locationRole === LocationRole.EMPLOYEE || locationRole === LocationRole.LOCATION_ADMIN,
      };
    });

    const deletedUsersLocationsIds = Object.values(originUsersLocationsWithLocationIds);
    callUpdateUsersLocationsMutation(filters, updatedDocs);
    if ((deletedUsersLocationsIds?.length || 0) > 0) callDeleteUsersLocationsMutation(deletedUsersLocationsIds);
  };

  return (
    <TabLayout onClick={onSubmit} loading={submitLoading}>
      {firstLoading ? (
        <CircularProgress />
      ) : (
        <div className='border-gray-border h-full border-b'>
          <UserFormLocationAssign
            style={{ height: '100%' }}
            minimizeThreshold={deviceSizes.numbers.xxl}
            locations={locations}
            setInputValues={setInputValues}
            inputValues={inputValues}
            user={user}
            selectedLocations={selectedLocations}
            onRightColumnSearch={fetchByQuery}
            fetchMoreLocations={fetchNextPageData}
          />
        </div>
      )}
    </TabLayout>
  );
};
export default React.memo(ClientViewManageLocations);
