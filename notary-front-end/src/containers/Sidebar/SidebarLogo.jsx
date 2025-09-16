/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/explicit-module-boundary-types */
import { Col, Row } from 'antd';
import Logo from 'components/Logo';
import { LogoTextStyled } from 'containers/Sidebar/styled';
import React from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';

import {
  NAV_STYLE_DRAWER,
  NAV_STYLE_FIXED,
  NAV_STYLE_MINI_SIDEBAR,
  NAV_STYLE_NO_HEADER_MINI_SIDEBAR,
  TAB_SIZE,
} from '../../constants/ThemeSetting';

const SidebarLogo = () => {
  const { width } = useSelector(({ settings }) => settings);
  let navStyle = useSelector(({ settings }) => settings.navStyle);
  if (width < TAB_SIZE && navStyle === NAV_STYLE_FIXED) {
    navStyle = NAV_STYLE_DRAWER;
  }
  const isStaging = import.meta.env.VITE_ENV === 'staging';

  return (
    <div className='gx-layout-sider-header !px-6 !py-2'>
      <Link to='/' className='w-full'>
        {navStyle === NAV_STYLE_NO_HEADER_MINI_SIDEBAR || navStyle === NAV_STYLE_MINI_SIDEBAR ? (
          <Logo className='h-7 w-full' whiteLogo={navStyle === NAV_STYLE_MINI_SIDEBAR} />
        ) : (
          <Row
            align='middle'
            className={`gx-m-0 transaction-all !flex-nowrap items-center gap-3 ${!isStaging && 'justify-center'}`}>
            <Col className='flex items-center gap-2'>
              <Logo className='h-7' whiteLogo />
              <LogoTextStyled>NotarizeMe</LogoTextStyled>
            </Col>
            {isStaging && (
              <Col>
                <div className='rounded-lg bg-[#C8007B] px-2 uppercase text-white'>
                  <span className='text-xs'>Staging</span>
                </div>
              </Col>
            )}
          </Row>
        )}
      </Link>
    </div>
  );
};

export default SidebarLogo;
