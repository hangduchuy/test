import React from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';

import SettingsAction from '../../../redux/settings/settings.actions';

const { toggleCollapsedSideNav } = SettingsAction;

const NoHeaderNotification = () => {
  const dispatch = useDispatch();
  const { navCollapsed } = useSelector(({ common }) => common);
  const { t } = useTranslation();

  return (
    <div className='gx-no-header-horizontal'>
      <div className='gx-d-block gx-d-lg-none gx-linebar gx-mr-xs-3'>
        <i
          className='gx-icon-btn icon icon-menu'
          onClick={() => {
            dispatch(toggleCollapsedSideNav(!navCollapsed));
          }}
        />
      </div>
      <div className='gx-no-header-horizontal-top'>
        <div className='gx-no-header-horizontal-top-center'>
          <i className='icon icon-alert gx-mr-3' />
          <p className='gx-mb-0 gx-text-truncate'>{t('app.announced')}</p>
        </div>
      </div>
    </div>
  );
};

export default NoHeaderNotification;
