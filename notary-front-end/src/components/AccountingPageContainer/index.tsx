import BaseStructure from 'components/BaseStructure';
import type { IBaseStructureProps } from 'components/BaseStructure/types';
import ROUTES from 'constants/route';
import { useRoutesDisplayValues } from 'hooks/useRoutesDisplayValues';
import React from 'react';

const AccountingPageContainer: React.FC<IBaseStructureProps> = ({ children, ...props }) => {
  const routeDisplayValue = useRoutesDisplayValues()[ROUTES.ACCOUNTING];
  return (
    <BaseStructure
      mobileThreshold={575}
      header={routeDisplayValue.text}
      headerIconName={routeDisplayValue.iconClass}
      {...props}>
      <div className='accounting-page-container'>{children}</div>
    </BaseStructure>
  );
};

export default React.memo(AccountingPageContainer);
