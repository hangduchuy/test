import { QuestionCircleOutlined } from '@ant-design/icons';
import { Tooltip } from 'antd';
import type { ReactNode } from 'react';
import React from 'react';
import type { GeneralFunction } from 'types/common';

const SectionHeader: React.FC<{
  title: string;
  className?: string;
  count?: number;
  explain?: string;
  rightIcon?: ReactNode;
  onRightIconClick?: GeneralFunction;
  isAllowAction?: boolean;
}> = ({ title, count, explain, rightIcon, isAllowAction = true, className, onRightIconClick }) => (
  <div className={`${className} flex items-center`}>
    <div className='flex items-center gap-2'>
      <p className='m-0 text-lg'>
        {title} {(count || count === 0) && <span className='text-label-color'>({count})</span>}
      </p>
      {explain && (
        <Tooltip title={explain}>
          <QuestionCircleOutlined
            style={{
              color: '#f4a200',
              cursor: 'default',
            }}
          />
        </Tooltip>
      )}
    </div>
    {rightIcon && isAllowAction && (
      <div
        className='cursor-pointer hover:opacity-70'
        onClick={() => {
          onRightIconClick?.();
        }}>
        {rightIcon}
      </div>
    )}
  </div>
);

export default React.memo(SectionHeader);
