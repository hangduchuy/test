import BaseStructure from 'components/BaseStructure';
import DefaultModal from 'components/common/DefaultModal';
import CreateLocationButton from 'components/Location/CreateLocationButton';
import useManageLocationsData from 'components/Location/hooks/useManageLocationsData';
import LocationForm from 'components/Location/LocationForm';
import LocationList from 'components/Location/LocationList';
import React from 'react';

const ManageLocations: React.FC = () => {
  const {
    locationTableProps,
    routeDisplayValue,
    locationModalVisible,
    setLocationModalVisible,
    isCompanyAdmin,
    updateMainLocation,
    updateUserLoading,
  } = useManageLocationsData();

  const onCreateLocationButtonClick = () => {
    setLocationModalVisible(true);
  };

  const closeModal = () => {
    setLocationModalVisible(false);
  };

  return (
    <BaseStructure
      header={`${routeDisplayValue.text}`}
      headerIconName={routeDisplayValue.iconClass}
      headerButton={isCompanyAdmin ? <CreateLocationButton onClick={onCreateLocationButtonClick} /> : undefined}>
      <DefaultModal
        props={{
          title: 'Create Location',
          visible: locationModalVisible && isCompanyAdmin,
          onCancel: closeModal,
          width: 768,
          bodyStyle: { padding: 0 },
        }}>
        <LocationForm closeModal={closeModal} refetchLocation={locationTableProps.refetch} />
      </DefaultModal>
      <LocationList
        {...locationTableProps}
        updateMainLocation={updateMainLocation}
        updateUserLoading={updateUserLoading}
      />
    </BaseStructure>
  );
};

export default React.memo(ManageLocations);
