/* eslint-disable react/no-array-index-key */
import get from 'lodash/get';
import React from 'react';
import { NotaryDocumentType } from 'types/profile';
import type { IDocumentType, IUser } from 'types/user';

import LongList from './LongList';

const BondAndInsuranceInfo: React.FC<{ user: IUser }> = ({ user }) => {
  const userDocuments = get(user, 'documents', []);
  const bonds: IDocumentType[] = [];
  userDocuments.forEach((doc: IDocumentType) => {
    if (doc.type === NotaryDocumentType.BOND) bonds.push(doc);
  });

  if (bonds && bonds.length > 0) {
    return (
      <LongList listLength={bonds.length}>
        <ul className='pl-0'>
          {bonds.map((bond: IDocumentType, index: number) => (
            <li key={index}>
              <div className='gx-info-content icon-content mb-10'>{bond.details.company}</div>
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

export default React.memo(BondAndInsuranceInfo);
