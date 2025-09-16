import ButtonWithSpinner from 'components/common/ButtonWithSpinner';
import React from 'react';
import type { GeneralFunction } from 'types/common';
import type { ILocation } from 'types/location';
import type { IUser } from 'types/user';

const SetMainLocationButton: React.FC<{
  updateMainLocation?: GeneralFunction;
  user?: IUser;
  location?: ILocation;
  loading?: boolean;
}> = ({ updateMainLocation, user, location, loading }) => {
  const isMainLocation = user?.mainLocation?.id === location?.id;
  const color = isMainLocation ? '#12995e' : '#038fde';
  const style = isMainLocation ? { cursor: 'auto' } : undefined;
  const buttonText = isMainLocation ? 'Main Location' : 'Set As Main Location';

  return (
    <ButtonWithSpinner
      spinnerColor='#038fde'
      className='set-main-location-btn'
      width='160px'
      buttonType='text'
      isLoading={loading}
      color={color}
      style={style}
      onClick={
        !isMainLocation
          ? (e) => {
              e.stopPropagation();
              updateMainLocation?.(location);
            }
          : undefined
      }>
      {buttonText}
    </ButtonWithSpinner>
  );
};

export default React.memo(SetMainLocationButton);
