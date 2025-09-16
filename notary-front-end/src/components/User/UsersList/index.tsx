import { Pagination, Row, Tag } from 'antd';
import ButtonWithSpinner from 'components/common/ButtonWithSpinner';
import type { ButtonWithSpinnerType } from 'components/common/ButtonWithSpinner/types';
import Table from 'components/Table';
import { useUserSlideInProps } from 'components/User/hooks/useUserSlideInProps';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import useSaveScrollPosition from 'hooks/useSaveScrollPosition';
import useWindowSize from 'hooks/useWindowSize';
import React, { useState } from 'react';
import SweetAlert from 'react-bootstrap-sweetalert';
import { useHistory } from 'react-router';
import type { GeneralFunction } from 'types/common';
import type { ITableProps } from 'types/table';
import { MobileTableType } from 'types/table';
import { RoleEnum, UserStatusEnum } from 'types/user';
import type { TableDataProps } from 'types/UserTable';
import { getNewQueryString, getStatusColor } from 'utils';
import type { TagProps } from 'utils/user';
import { getRoleTagProps } from 'utils/user';

import { TableContainerStyled, WithSlideInComponentStyled } from './styled';

// const DESIGN_TYPES = {
//   GRID: 'grid',
//   TABLE: 'table',
// };
// const CURRENT_DESIGN = DESIGN_TYPES.TABLE;

const SlideInActionButton = (props: ButtonWithSpinnerType) => (
  <ButtonWithSpinner
    height='auto'
    width='auto'
    className='!m-0 !p-0 !leading-none'
    buttonType='text'
    color='#038fde'
    {...props}
  />
);

const RoleTagComponent: React.FC<{ tagProps: TagProps }> = ({ tagProps }) => (
  <Tag
    color={tagProps.color}
    style={{
      margin: 0,
      width: 80,
      textAlign: 'center',
    }}>
    {tagProps.text}
  </Tag>
);

const UsersList: React.FC<
  ITableProps<TableDataProps> &
    Partial<{
      changeSlideInState: GeneralFunction;
      slideInVisible: boolean;
      refetchUsers: GeneralFunction;
      onShowInvitationLinkClick: GeneralFunction;
      onResendInvitationClick: GeneralFunction;
    }>
> = ({ onShowInvitationLinkClick, onResendInvitationClick, ...tableProps }) => {
  // const generateUserList = useCallback(({ id, firstName, lastName, email, role }) => {
  //   if (CURRENT_DESIGN === DESIGN_TYPES.GRID) {
  //     return (
  //       <Col key={id} span={24} md={12} xl={8}>
  //         <DataCard main={role} sub={`${firstName} ${lastName}`} extra={[email]} />
  //       </Col>
  //     );
  //   }
  // }, []);
  const [saveCurrentScrollPos, resetToCurrentScrollPos] = useSaveScrollPosition();
  const history = useHistory();
  const { location } = history;
  const [activeUserId, setActiveUserId] = useState('');
  const isCurrentUserAdmin = useCurrentLoggedInUser().role === RoleEnum.ADMIN;

  const mainContentConverterWhenSlideActive = (data: Record<string, any>) => {
    const roleForTagProp = isCurrentUserAdmin ? data?.role : data?.companyRole;
    const tagProps = getRoleTagProps(roleForTagProp);

    return {
      ...data,
      fullName: (
        <span className='gx-font-weight-medium'>{data?.firstName ? `${data?.firstName} ${data?.lastName}` : '--'}</span>
      ),
      role: <RoleTagComponent tagProps={tagProps} />,
      status: (
        <span style={{ width: 80, display: 'inline-block', textAlign: 'center', color: getStatusColor(data?.status) }}>
          {data?.status}
        </span>
      ),
      resendInvitation:
        data?.status !== UserStatusEnum.SENT ? undefined : (
          <SlideInActionButton onClick={() => onResendInvitationClick?.(data)}>Resend Invitation</SlideInActionButton>
        ),
      showInvitationLink:
        data?.status !== UserStatusEnum.SENT ? undefined : (
          <SlideInActionButton onClick={() => onShowInvitationLinkClick?.(data)}>Show Invitation</SlideInActionButton>
        ),
    };
  };

  // if (error) return <p>Error :(</p>;
  const onContentClick = (data: Record<string, any>) => {
    setActiveUserId(data.key);
    tableProps.changeSlideInState?.(true);
  };

  const onPageChange = (page: number) => {
    const newQueryString = getNewQueryString(location.search, { page });
    history.push({
      pathname: location.pathname,
      search: newQueryString,
    });
  };

  const closeDrawer = () => {
    tableProps.changeSlideInState?.(false);
    resetToCurrentScrollPos();
  };

  const { slideInProps: userSlideInProps, alertProps } = useUserSlideInProps({
    onClose: closeDrawer,
    selectedUserId: activeUserId,
    refetchUsers: tableProps.refetchUsers,
  });

  const { meta } = tableProps;
  const { isMobile } = useWindowSize(tableProps.widthThreshold || 597);
  return (
    <Row style={{ width: '100%', margin: 0, height: '100%' }}>
      <SweetAlert {...alertProps} />
      <WithSlideInComponentStyled
        activeKey={activeUserId}
        highlightActiveContent
        onContentClick={onContentClick}
        slideInProps={userSlideInProps}
        slideInVisible={tableProps.slideInVisible}
        mainContentDataWhenSlideIn={tableProps.dataSource}
        displayDataKeysWhenSlideIn={['fullName', 'role', 'email', 'status', 'resendInvitation', 'showInvitationLink']}
        mainContentDataConverter={mainContentConverterWhenSlideActive}
        renderExtraWhenSlideIn={
          <div className='gx-flex-column gx-justify-content-end gx-align-items-end gx-h-100 gx-mt-3'>
            <Pagination
              style={{ marginLeft: 15, height: 'auto' }}
              total={meta?.itemCount}
              defaultCurrent={1}
              onChange={onPageChange}
            />
          </div>
        }>
        <TableContainerStyled
          style={{
            padding: isMobile ? 15 : 0,
          }}
          span={24}>
          <Table
            {...tableProps}
            onRow={(record) => ({
              onClick: () => {
                setActiveUserId(record.key);
                tableProps.changeSlideInState?.(true);
                saveCurrentScrollPos();
              },
            })}
            className='gx-table-responsive table-users'
            mobileDesignType={MobileTableType.RESPONSIVE_TABLE}
          />
        </TableContainerStyled>
      </WithSlideInComponentStyled>
    </Row>
  );
};

export default React.memo(UsersList);
