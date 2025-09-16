import ROUTES from 'constants/route';
import React from 'react';
import { Link } from 'react-router-dom';
import type { IDashboardCard } from 'types/dashboard';

import { SkeletonStyled, WidgetStyled } from './styled';

const WithoutNotaryTransactionsCard: React.FC<IDashboardCard> = ({ loading, count }) => {
  const transactionCountText = `${count} Transaction${count > 1 ? 's' : ''}`;
  return (
    <Link style={{ maxWidth: '100%' }} to={{ pathname: ROUTES.TRANSACTIONS, search: '?withoutNotary=true' }}>
      <WidgetStyled style={{ background: '#564093' }} styleName='gx-pink-purple-gradient gx-text-white gx-card-1367-p'>
        <SkeletonStyled loading={loading}>
          <h2 className='gx-font-weight-semi-bold gx-text-white'>Transactions Without Notary</h2>
          <p>{transactionCountText}</p>
          <p className='gx-fs-sm gx-mb-0 gx-d-block gx-text-white'>&gt; See details</p>
        </SkeletonStyled>
      </WidgetStyled>
    </Link>
  );
};

export default React.memo(WithoutNotaryTransactionsCard);
