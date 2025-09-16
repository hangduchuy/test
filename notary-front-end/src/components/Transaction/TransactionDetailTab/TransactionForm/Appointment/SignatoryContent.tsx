import Avatar from 'antd/lib/avatar/avatar';
import ButtonWithSpinner from 'components/common/ButtonWithSpinner';
import DataCard from 'components/DataCard';
import { AvatarContainerStyled } from 'components/Transaction/styled';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import get from 'lodash/get';
import React from 'react';
import type { IUser } from 'types/user';
import { fastGetDefaultAvatarUrl, formatPhoneNumber, getFullName, truncateLongString } from 'utils';

const SignatoryContent: React.FC<{
  index: number;
  userDetail?: IUser;
  onAssignSignatory?: (id: string | undefined) => void;
  handleRemoveSignatory?: (id: string | undefined) => void;
  assignedSignatoryIds?: string[];
}> = ({ index, userDetail, onAssignSignatory, handleRemoveSignatory, assignedSignatoryIds }) => {
  const signatoryPhone = get(userDetail, ['contacts', '0', 'number'], '');
  const userId = useCurrentLoggedInUser().id;
  const extraFields = [
    <span key={userDetail?.email}>{truncateLongString(userDetail?.email ?? '', 30, true)}</span>,
    <span key={signatoryPhone}>{formatPhoneNumber(signatoryPhone)}</span>,
  ];

  const userFullName = getFullName(userDetail);

  const isSignatoryAssignedInApp = assignedSignatoryIds?.includes(userDetail?.id || '');

  const isDisabledButton = isSignatoryAssignedInApp && userId === userDetail?.id;
  return (
    <div key={index}>
      <DataCard
        avatar={
          <AvatarContainerStyled className='gx-pl-3'>
            <Avatar
              style={{ minWidth: 40, minHeight: 40 }}
              className='gx-mr-2'
              src={fastGetDefaultAvatarUrl(userDetail)}
            />
          </AvatarContainerStyled>
        }
        main={userFullName}
        extra={extraFields}
        height='100px'
        width='330px'
        mobileWidth='280px'
        mobileThreshold={480}
        style={{ background: '#dfedf5', margin: '10px 0', width: '100%' }}>
        {isSignatoryAssignedInApp ? (
          <ButtonWithSpinner
            disabled={isDisabledButton}
            buttonType='text'
            width='100%'
            color='#ff3030'
            spinnerColor='#ff3030'
            onClick={() => {
              handleRemoveSignatory?.(userDetail?.id);
            }}>
            {isDisabledButton ? 'Used' : 'Remove'}
          </ButtonWithSpinner>
        ) : (
          <ButtonWithSpinner
            buttonType='text'
            width='100%'
            color='#038fde'
            spinnerColor='#038fde'
            onClick={() => {
              onAssignSignatory?.(userDetail?.id);
            }}>
            Assign
          </ButtonWithSpinner>
        )}
      </DataCard>
    </div>
  );
};

export default SignatoryContent;
