import get from 'lodash/get';
import React from 'react';
import type { IUser } from 'types/user';

const GeneralInfo: React.FC<{ user: IUser }> = ({ user }) => {
  const firstName = get(user, 'firstName', '');
  const lastName = get(user, 'lastName', '');
  if (firstName || lastName) {
    return <div className='gx-info-content'>{`${firstName} ${lastName}`}</div>;
  }

  return (
    <div>
      <div className='gx-info-content'>None</div>
    </div>
  );
};

export default React.memo(GeneralInfo);
