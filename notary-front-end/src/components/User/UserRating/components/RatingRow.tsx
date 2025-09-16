import { Avatar, Rate, Tooltip } from 'antd';
import React from 'react';
import type { IUser } from 'types/user';
import { fastGetDefaultAvatarUrl, getFullName } from 'utils';

interface WrapperProps extends React.HTMLAttributes<HTMLDivElement> {
  user?: IUser;
  rating?: number;
  viewUserRating?: (user: IUser) => void;
}
const RatingRow: React.FC<WrapperProps> = ({ user, viewUserRating, rating = 0, ...props }) => (
  <div
    onClick={(e) => {
      e.stopPropagation();
      if (!user) return;
      viewUserRating?.(user);
    }}
    className='hover:cursor-pointer'
    {...props}>
    <Tooltip title={getFullName(user)} placement='top'>
      <Avatar src={fastGetDefaultAvatarUrl(user)} className='gx-mr-2' />
    </Tooltip>
    <Rate allowHalf style={{ fontSize: '0.8rem' }} value={rating} disabled />
  </div>
);

export default React.memo(RatingRow);
