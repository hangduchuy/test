import { Avatar, Tooltip } from 'antd';
import type { MouseEvent, ReactElement } from 'react';
import React from 'react';
import type { ICommonUserWithContact, IUser } from 'types/user';
import { fastGetDefaultAvatarUrl, formatPhoneNumber, getFullName, getUserPhoneNumber, truncateLongEmail } from 'utils';

type ISignatory = ICommonUserWithContact;
const SignatoryRow: React.FC<{
  signatory?: ISignatory;
  className?: string;
  icon?: ReactElement | boolean;
  iconClassName?: string;
  onIconClick?: (event: MouseEvent<HTMLButtonElement>) => void;
}> = ({ signatory, className, icon, iconClassName, onIconClick }) => {
  const phoneNumber = formatPhoneNumber(getUserPhoneNumber(signatory));
  return (
    <div className={`user-row-wrapper flex w-full items-center gap-3 ${className || ''}`}>
      <div className='flex flex-1 gap-3'>
        <div className='user-row-avatar'>
          <Avatar size={50} src={fastGetDefaultAvatarUrl(signatory as unknown as IUser)} />
        </div>
        <div className='user-row-information flex flex-1 flex-col'>
          <span className='text-sm'>{getFullName(signatory as unknown as IUser)}</span>
          <span className='line-clamp-1 font-light'>
            {signatory?.email && <Tooltip title={signatory.email}>{truncateLongEmail(signatory.email)}</Tooltip>}
          </span>
          <span className='font-light'>{phoneNumber}</span>
        </div>
      </div>
      {icon && (
        <div className={`user-row-action ${iconClassName || ''}`}>
          <button type='button' className='hover:opacity-70' onClick={onIconClick}>
            {icon}
          </button>
        </div>
      )}
    </div>
  );
};
export default SignatoryRow;
