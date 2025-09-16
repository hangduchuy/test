/* eslint-disable react/no-array-index-key */
import get from 'lodash/get';
import React from 'react';
import { NotaryDocumentType } from 'types/profile';
import type { IDocumentType, IUser } from 'types/user';

import LongList from './LongList';

const CommissionInfo: React.FC<{ user: IUser }> = ({ user }) => {
  const userDocuments = get(user, 'documents', []) || [];
  const commissions: IDocumentType[] = [];
  userDocuments.forEach((doc: IDocumentType) => {
    if (doc.type === NotaryDocumentType.COMMISSION) commissions.push(doc);
  });

  if (commissions && commissions.length > 0) {
    return (
      <LongList listLength={commissions.length}>
        <ul className='pl-0'>
          {commissions.map((commission: IDocumentType, index: number) => (
            <li key={index}>
              <div className='gx-info-content icon-content mb-10'>{commission.details.county}</div>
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

export default React.memo(CommissionInfo);
