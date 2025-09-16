/* eslint-disable react/no-array-index-key */
import React from 'react';
import type { IOtherEmailType, IUser } from 'types/user';

import LongList from './LongList';

const EnailInfo: React.FC<{ user: IUser }> = ({ user }) => {
  const { email, otherEmails } = user;

  return (
    <LongList listLength={otherEmails.length}>
      <div className='gx-row-container'>
        <div className='gx-row-wrapper'>
          <div className='gx-child-row title'>Primary & Sign-in:</div>
          <div className='gx-child-row content'>{email}</div>
        </div>
        {[otherEmails].flat().map((otherEmail: IOtherEmailType, index) => (
          <div key={index} className='gx-row-wrapper'>
            <div className='gx-child-row title'>{otherEmail.type}:</div>
            <div className='gx-child-row content'>{otherEmail.address}</div>
          </div>
        ))}
      </div>
    </LongList>
  );
};

export default React.memo(EnailInfo);
