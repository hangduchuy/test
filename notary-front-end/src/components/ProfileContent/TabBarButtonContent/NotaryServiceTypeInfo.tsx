/* eslint-disable react/no-array-index-key */
import get from 'lodash/get';
import React from 'react';
import type { IService } from 'types/services';
import type { IUser } from 'types/user';

import LongList from './LongList';

const NotaryServiceTypeInfo: React.FC<{ user: IUser }> = ({ user }) => {
  const notaryServiceTypes: IService[] = get(user, 'notaryServiceTypes', []);

  if (notaryServiceTypes && notaryServiceTypes.length > 0) {
    return (
      <LongList listLength={notaryServiceTypes.length}>
        <ul className='pl-0'>
          {notaryServiceTypes.map((serviceType: IService, index: number) => (
            <li key={index}>
              <div className='gx-info-content icon-content mb-10'>{serviceType.name}</div>
            </li>
          ))}
        </ul>
      </LongList>
    );
  }

  return (
    <div>
      <div className='gx-info-content'>None</div>
    </div>
  );
};

export default React.memo(NotaryServiceTypeInfo);
