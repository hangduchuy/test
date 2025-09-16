import { Col } from 'antd';
import Avatar from 'antd/lib/avatar/avatar';
import DataCard from 'components/DataCard';
import type { IDataCardAction } from 'components/ProfileContent/NotaryFileUploadTemplate/types';
import { DataCardActionType } from 'components/ProfileContent/NotaryFileUploadTemplate/types';
import useRoleCheck from 'hooks/useRoleCheck';
import get from 'lodash/get';
import React from 'react';
import type { ISignatoryInputProps } from 'types/transaction';
import { formatPhoneNumber, getDefaultAvatarUrl } from 'utils';

import { AvatarContainerStyled } from '../../styled';

const SignatoryCard: React.FC<{
  signatoryData: ISignatoryInputProps;
  onEditClick: (signatoryData: ISignatoryInputProps) => void;
  onDeleteClick?: (signatoryData: ISignatoryInputProps) => void;
}> = ({ signatoryData, onEditClick, onDeleteClick }) => {
  const signatoryPhone = get(signatoryData, ['contacts', '0', 'number'], '');
  const extraFields = [
    <span key='signatory'>{signatoryData.email}</span>,
    <span key='phone'>{formatPhoneNumber(signatoryPhone)}</span>,
  ];
  const { isClient } = useRoleCheck();
  const action: IDataCardAction = {
    type: DataCardActionType.INTERACT,
    delete: onDeleteClick
      ? () => {
          onDeleteClick(signatoryData);
        }
      : undefined,
  };

  const userFullName = `${signatoryData?.firstName} ${signatoryData?.lastName}`;

  return (
    <Col style={{ marginLeft: 16, marginRight: 16 }}>
      <DataCard
        onClick={() => {
          onEditClick(signatoryData);
        }}
        avatar={
          <AvatarContainerStyled className='gx-pl-3'>
            <Avatar
              style={{ minWidth: 40, minHeight: 40 }}
              className='gx-mr-2'
              size='large'
              src={signatoryData?.avatar?.thumbnailPipeFrom || getDefaultAvatarUrl(userFullName)}
            />
          </AvatarContainerStyled>
        }
        avatarSizes={{ height: '100px' }}
        main={`${signatoryData.firstName} ${signatoryData.lastName}`.toUpperCase()}
        extra={extraFields}
        action={isClient ? action : undefined}
        height='100px'
        width='330px'
        mobileWidth='280px'
        mobileThreshold={480}
      />
    </Col>
  );
};

export default React.memo(SignatoryCard);
