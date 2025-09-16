import { Tooltip } from 'antd';
import DefaultModal from 'components/common/DefaultModal';
import deviceSizes from 'constants/deviceSizes';
import useWindowSize from 'hooks/useWindowSize';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

import UserFavoriteTable from './UserFavoriteTable';

const UserFavoritesList: React.FC = () => {
  const [visible, setVisible] = useState<boolean>(false);

  const { t } = useTranslation();

  const mobileThreshold = deviceSizes.numbers.md;

  const { isMobile } = useWindowSize(mobileThreshold);

  const closeModal = () => {
    setVisible(false);
  };
  return (
    <div>
      <Tooltip title={t('favorites.view')} placement='bottom'>
        <span
          className='gx-pointer gx-d-block favorite-list text-xl'
          style={{ color: '#2A3037' }}
          onClick={() => {
            setVisible(!visible);
          }}>
          <span className='gx-pointer gx-d-block'>
            <i style={{ fontSize: '20px' }} className='icon icon-like-o' />
          </span>
        </span>
      </Tooltip>
      <DefaultModal
        props={{
          width: isMobile ? 300 : 800,
          style: { maxWidth: '100%', padding: 0 },
          visible,
          title: t('favorites.list'),
          onCancel: closeModal,
        }}>
        <UserFavoriteTable />
      </DefaultModal>
    </div>
  );
};

export default UserFavoritesList;
