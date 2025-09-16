import ROUTES from 'constants/route';
import React from 'react';
import { Link } from 'react-router-dom';
import type { IDashboardCard } from 'types/dashboard';

import { SkeletonStyled, WidgetStyled } from './styled';

const InactiveUsersCard: React.FC<IDashboardCard> = ({ loading, count }) => {
  const numberOfUsersText = `${count} User${count > 1 ? 's' : ''}`;

  return (
    <Link
      style={{
        maxWidth: '100%',
      }}
      to={{ pathname: ROUTES.USERS, search: '?role=NOTARY&isVerified=false' }}>
      <WidgetStyled
        style={{ background: 'linear-gradient(325deg, #45d1e6 0%, #4363c6 100%)' }}
        styleName='gx-blue-cyan-gradient gx-text-white gx-card-1367-p gx-mr-5'>
        <SkeletonStyled loading={loading}>
          <h2 className='gx-font-weight-semi-bold gx-text-white'>Unverified Notaries</h2>
          <p>{numberOfUsersText}</p>
          <p className='gx-fs-sm gx-mb-0 gx-d-block gx-text-white'>&gt; See details</p>
        </SkeletonStyled>
      </WidgetStyled>
    </Link>
  );
};

export default React.memo(InactiveUsersCard);
