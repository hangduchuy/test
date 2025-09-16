import classNames from 'classnames';
import React from 'react';

import RowTransition from './RowTransition';
import type { IDataRowProps } from './types';

const DataRow: React.FC<IDataRowProps> = ({
  mainText,
  subText1,
  subText2,
  avatar,
  rightButtons,
  hasBorderTop = true,
}) => (
  <RowTransition>
    <div
      className={classNames('p-3 flex items-center', {
        'border-gray-border border-t': hasBorderTop,
      })}>
      {React.cloneElement(avatar, {
        className: '!w-10 !h-10 !mr-3 !flex !items-center !justify-center !text-paragraph',
      })}
      <div>
        <h4 className='text-base'>{mainText}</h4>
        <p className='text-paragraph mb-0 text-sm'>{subText1}</p>
        <p className='text-paragraph mb-0 text-sm'>{subText2}</p>
      </div>
      {rightButtons && <div className='ml-auto'>{rightButtons}</div>}
    </div>
  </RowTransition>
);
export default DataRow;
