import { Avatar, Col, Popover, Row } from 'antd';
import DefaultModal from 'components/common/DefaultModal';
import UploadAvatarModal from 'components/User/UploadAvatarModal';
import ChangePasswordModal from 'components/UserInfo/ChangePasswordModal';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import useUserMenu from 'hooks/useUserMenu';
import React from 'react';
import { useSelector } from 'react-redux';
import { RoleEnum } from 'types/user';

import { NAV_STYLE_FIXED } from '../../constants/ThemeSetting';

const UserProfile = () => {
  const {
    onChangePasswordCancel,
    resetPasswordModalVisible,
    userMenuOptions,
    onVisibleChange,
    popoverVisibility,
    smallAvatarURL,
    onAvatarClick,
    fullName,
    toggle,
    closeUploadModal,
    mainLocation,
    onLocationClick,
    LocationSelectComponent,
    onLocationModalCancel,
    locationModalVisibility,
    locations,
  } = useUserMenu();
  const { navStyle } = useSelector(({ settings }) => settings);
  const { role } = useCurrentLoggedInUser();
  const isMoreThanOneLocation = (locations?.length || 0) > 1;
  const doesLocationExist = locations?.length;
  const isUserClient = role === RoleEnum.CLIENT;
  const isFixedSidebar = navStyle === NAV_STYLE_FIXED;
  return (
    <div className='gx-flex-row gx-align-items-center gx-avatar-row'>
      <DefaultModal
        props={{
          visible: locationModalVisibility,
          onCancel: onLocationModalCancel,
          title: 'Set Current Office Location',
        }}>
        <LocationSelectComponent />
      </DefaultModal>
      <ChangePasswordModal onCancel={onChangePasswordCancel} visible={resetPasswordModalVisible} />

      <Row wrap={false} align='middle' className={`${isFixedSidebar && '!m-0'}`} style={{ flexWrap: 'nowrap' }}>
        <Col
          onClick={(e) => {
            onAvatarClick(e);
          }}>
          <Avatar src={smallAvatarURL} className='gx-size-40 gx-pointer gx-mr-3' alt='' />
        </Col>
        <Col className='gx-d-flex flex-col' flex={1}>
          <Popover
            placement='bottomRight'
            trigger='click'
            content={userMenuOptions}
            onVisibleChange={onVisibleChange}
            visible={popoverVisibility}>
            <div className='hover:text-secondary-color flex cursor-pointer gap-1 text-base'>
              <span className='gx-avatar-name'>{fullName}</span>
              <span style={{ minWidth: 12 }}>
                <i className='icon icon-chevron-down gx-fs-xxs' />
              </span>
            </div>
          </Popover>
          {isUserClient && (
            <div
              onClick={isMoreThanOneLocation || (!mainLocation && doesLocationExist) ? onLocationClick : undefined}
              className={`pt-2 text-sm opacity-75 ${
                isMoreThanOneLocation || (!mainLocation && doesLocationExist)
                  ? 'hover:text-secondary-color cursor-pointer'
                  : ''
              }`}>
              <span className='gx-user-main-location'>
                {mainLocation ? mainLocation.name : 'Set Current Office Location'}
              </span>
            </div>
          )}
        </Col>
      </Row>
      <UploadAvatarModal visible={toggle} onCloseModal={closeUploadModal} />
    </div>
  );
};

export default UserProfile;
