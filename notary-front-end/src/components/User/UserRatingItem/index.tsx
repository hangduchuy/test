import { Avatar, Comment, List, Rate, Tooltip } from 'antd';
import TextReadMore from 'components/TextReadMore';
import { FORMAT_DATE_FOR_DISPLAY_FULL } from 'constants/days';
import moment from 'moment';
import React from 'react';
import type { IUser } from 'types/user';
import type { IUserRating } from 'types/userRating';
import { fastGetDefaultAvatarUrl, getFullName } from 'utils';

const UserRatingItem: React.FC<{
  currentUser?: IUser;
  userRating?: IUserRating;
}> = ({ currentUser, userRating }) => (
  <List.Item
    style={{
      padding: '0 0.5rem',
    }}>
    <Comment
      author={
        <p className={`gx-mb-0 text-sm ${userRating?.raterUser?.id === currentUser?.id && 'font-medium'}`}>
          {getFullName(userRating?.raterUser) || 'Unknown'}
        </p>
      }
      avatar={<Avatar src={fastGetDefaultAvatarUrl(userRating?.raterUser)} />}
      content={
        <>
          <Rate allowHalf style={{ fontSize: '0.8rem' }} value={userRating?.rating} disabled />
          <p className='mt-1'>
            <TextReadMore text={userRating?.review || ''} />
          </p>
        </>
      }
      datetime={
        <Tooltip title={moment(userRating?.createdAt).format(FORMAT_DATE_FOR_DISPLAY_FULL)}>
          <span>{moment(userRating?.createdAt).fromNow()}</span>
        </Tooltip>
      }
    />
  </List.Item>
);
export default React.memo(UserRatingItem);
