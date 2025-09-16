import React from 'react';
import { useTranslation } from 'react-i18next';
import type { IContentHeaderProps } from 'types/profile';

import { GeneralIcon, TabContentHeaderStyled } from './styled';

const ContentHeader: React.FC<IContentHeaderProps> = ({ titleId, toggleMenu, toggle, className, children }) => {
  const { t } = useTranslation();

  return (
    <TabContentHeaderStyled className={`gx-tab-content-header ${className}`}>
      {toggleMenu && (
        <button className='nav-bar-button' onClick={toggleMenu} type='button'>
          {toggle ? <GeneralIcon size='10px' className='icon icon-charvlet-left' /> : <></>}
          <GeneralIcon size='20px' className='icon icon-menu' />
          {!toggle ? <GeneralIcon size='10px' className='icon icon-charvlet-right' /> : <></>}
        </button>
      )}
      {titleId && <span>{t(`userProfile.${titleId}` as any)}</span>}
      {children}
    </TabContentHeaderStyled>
  );
};

export default React.memo(ContentHeader);
