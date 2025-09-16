import { Avatar, Rate, Space } from 'antd';
import { TOTAL_STAR } from 'constants/rating';
import React, { memo } from 'react';
import type { IUser } from 'types/user';
import { fastGetDefaultAvatarUrl, getFullName } from 'utils';

import { AvatarWrapper } from '../styled';

const UserInformationRating: React.FC<{
  ratedUser?: IUser;
  setRatingValue?: (value: number) => void;
  ratingValue?: number;
}> = ({ ratedUser, ratingValue, setRatingValue }) => (
  <Space direction='vertical' size='small' className='w-full'>
    <AvatarWrapper>
      <Avatar
        size={{ xs: 80, sm: 80, md: 120, lg: 120, xl: 120, xxl: 150 }}
        alt='Avatar'
        src={fastGetDefaultAvatarUrl(ratedUser)}
      />
    </AvatarWrapper>
    <p className='gx-mb-0  user-full-name text-center sm:text-lg lg:text-2xl'>{getFullName(ratedUser)}</p>
    <Rate
      allowHalf
      className='w-full text-center'
      style={{ fontSize: '1.5rem' }}
      value={ratingValue}
      onChange={setRatingValue}
      disabled={!setRatingValue}
    />
    <p className='gx-mb-0 text-center text-lg'>
      {ratingValue || 0} / {TOTAL_STAR}
    </p>
  </Space>
);

export default memo(UserInformationRating);
