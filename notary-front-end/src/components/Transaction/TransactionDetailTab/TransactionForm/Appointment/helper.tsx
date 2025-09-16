import { Avatar, Tag } from 'antd';
import { selectValueSeparator } from 'constants/selectValueSeparator';
import React from 'react';
import type { IUser } from 'types/user';
import { getDefaultAvatarUrl, getRoleTagProps } from 'utils';

export const userSelectOptionsMapper = (user: IUser) => {
  const tagProps = getRoleTagProps(user.role);
  const userFullName = `${user.firstName} ${user.lastName}`;
  return {
    value: `${userFullName}${selectValueSeparator}${user.id}`,
    label: (
      <div className='gx-d-flex gx-align-items-center'>
        <Avatar
          style={{ width: 25, height: 25 }}
          className='gx-mr-2'
          src={user.avatar?.thumbnailPipeFrom || getDefaultAvatarUrl(userFullName)}
        />
        <div>{`${user.firstName} ${user.lastName}`}</div>
        <div style={{ margin: '0 5px' }}>-</div>
        <Tag className='gx-m-0' color={tagProps.color}>
          {tagProps.text}
        </Tag>
      </div>
    ),
  };
};
