import { ConfirmButton } from 'components/common/DefaultFormButton';
import type { ReactElement } from 'react';
import React from 'react';
import type { GeneralFunction } from 'types/common';

const TabLayout: React.FC<{ onClick?: GeneralFunction; children: ReactElement | string; loading?: boolean }> = ({
  children,
  onClick,
  loading,
}) => (
  <div className='flex h-full flex-col '>
    <div className='flex-1 overflow-y-auto overflow-x-hidden'>{children}</div>
    <div className='m-0 flex justify-center p-4'>
      <ConfirmButton isLoading={loading} onClick={onClick}>
        Save
      </ConfirmButton>
    </div>
  </div>
);

export default React.memo(TabLayout);
