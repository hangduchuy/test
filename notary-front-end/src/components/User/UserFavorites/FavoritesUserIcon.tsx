import { HeartFilled, HeartOutlined } from '@ant-design/icons';
import { Tooltip } from 'antd';
import type { DebouncedFunc } from 'lodash';
import React from 'react';
import { useTranslation } from 'react-i18next';
import type { GeneralFunction } from 'types/common';

const FavoritesUserIcon: React.FC<{
  isFavored?: boolean;
  handleFavoriteButtonClick?: DebouncedFunc<() => void> | GeneralFunction;
}> = ({ isFavored, handleFavoriteButtonClick }) => {
  const { t } = useTranslation();

  return (
    <Tooltip title={t(isFavored ? 'favorites.remove' : 'favorites.add')} placement='top'>
      <span
        className='text-primary-color user-favorite-icon ml-2 flex cursor-pointer text-xl hover:opacity-80'
        onClick={() => {
          handleFavoriteButtonClick?.();
        }}>
        {isFavored ? <HeartFilled className='favorite-icon' /> : <HeartOutlined className='unfavorite-icon' />}
      </span>
    </Tooltip>
  );
};

export default React.memo(FavoritesUserIcon);
