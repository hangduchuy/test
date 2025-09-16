import get from 'lodash/get';
import React from 'react';
import type { ICompany } from 'types/company';
import type { IUser } from 'types/user';

const CompanyInfo: React.FC<{ user?: IUser; company?: ICompany }> = ({ user, company }) => {
  const companyName: string | undefined = get(user, 'company.name') || get(company, 'name');
  if (!companyName) return <div className='gx-info-content mb-10'>None</div>;
  return (
    <div>
      <div className='gx-info-content mb-10'>{companyName}</div>
    </div>
  );
};

export default React.memo(CompanyInfo);
