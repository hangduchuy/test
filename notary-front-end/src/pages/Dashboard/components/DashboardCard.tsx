import type { CSSProperties } from 'react';
import React from 'react';
import { Link } from 'react-router-dom';

import { SkeletonStyled, WidgetStyled } from './styled';

const DashboardCard: React.FC<{
  route: string;
  search?: string;
  loading?: boolean;
  title?: string;
  text?: string | number;
  styleName?: string;
  style?: CSSProperties;
}> = ({ route, loading, title, text, search, styleName, style }) => (
  <Link style={{ maxWidth: '100%' }} to={{ pathname: route, search }}>
    <WidgetStyled style={style} styleName={`gx-text-white gx-card-1367-p gx-mr-5 ${styleName}`}>
      <SkeletonStyled loading={loading}>
        {title && <h2 className='gx-font-weight-semi-bold gx-text-white'>{title}</h2>}
        {text && <p>{text}</p>}
        <p className='gx-fs-sm gx-mb-0 gx-d-block gx-text-white'>&gt; See details</p>
      </SkeletonStyled>
    </WidgetStyled>
  </Link>
);

export default React.memo(DashboardCard);
