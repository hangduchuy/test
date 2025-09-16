import get from 'lodash/get';
import React from 'react';
import type { IContactType } from 'types/user';
import { formatPhoneNumber } from 'utils';

import LongList from './LongList';

const ContactInfo: React.FC<{ user: unknown }> = ({ user }) => {
  const contacts: IContactType[] = get(user, 'contacts', []);

  if (contacts && contacts.length > 0) {
    return (
      <LongList listLength={contacts.length}>
        <div className='gx-row-container'>
          {contacts.map((contact: IContactType) => (
            <div key={`${Math.random()}-${contact.type}`} className='gx-row-wrapper'>
              <div className='gx-child-row title'>{contact.type}:</div>
              <div className='gx-child-row content'>
                <div>{formatPhoneNumber(contact.number)}</div>
              </div>
            </div>
          ))}
        </div>
      </LongList>
    );
  }

  return (
    <div>
      <div className='gx-info-content'>None</div>
    </div>
  );
};

export default React.memo(ContactInfo);
