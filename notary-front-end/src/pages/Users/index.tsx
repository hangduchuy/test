import { notification, Tag, Tooltip } from 'antd';
import type { ColumnsType } from 'antd/lib/table/interface';
import BaseStructure from 'components/BaseStructure';
import ButtonWithSpinner from 'components/common/ButtonWithSpinner';
import DefaultModal from 'components/common/DefaultModal';
import IconComponent from 'components/common/IconComponent';
import { InputComponent } from 'components/common/Input';
import SearchBarSuggestion from 'components/common/SearchBarSuggestion';
import PageWithTableContainer from 'components/PageWithTableContainer/PageWithTableContainer';
import CreateUserButton from 'components/User/CreateUserButton';
import CreateUserModal from 'components/User/CreateUserModal';
import Filter from 'components/User/Filter';
import UsersList from 'components/User/UsersList';
import ROUTES from 'constants/route';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import { useTableGetUsers } from 'hooks/apollo/queries/Users/useGetUsers';
// import { IMobileTableConfig } from 'types/table';
import { useQueryParamsAsKeyValuePair } from 'hooks/useQueryParams';
import { useRoutesDisplayValues } from 'hooks/useRoutesDisplayValues';
import isEmpty from 'lodash/isEmpty';
import React, { useCallback, useRef, useState } from 'react';
import { SearchScopeEnum } from 'redux/search/types';
import AuthService from 'services/api/auth.service';
import type { GeneralFunction } from 'types/common';
import type { CompanyRoleEnum, IUser } from 'types/user';
import { RoleEnum, UserStatusEnum } from 'types/user';
import type { TableDataProps } from 'types/UserTable';
import { getStatusColor } from 'utils';
import { getRoleTagProps } from 'utils/user';

const NULL_RENDER = '--';

const Users: React.FC = () => {
  const routeDisplayValue = useRoutesDisplayValues()[ROUTES.USERS];
  const [slideInVisible, setSlideInVisible] = useState(false);
  const query = useQueryParamsAsKeyValuePair();
  const [resendInviteLoadings, setResendInviteLoadings] = useState<Record<string, boolean>>();
  const [selectedUser, setSelectedUser] = useState<IUser>();
  const currentUserRole = useCurrentLoggedInUser().role;
  const isAdmin = currentUserRole === RoleEnum.ADMIN;
  const isClient = currentUserRole === RoleEnum.CLIENT;

  const refetchRef = useRef<GeneralFunction>();

  // const mobileConfig: IMobileTableConfig<TableDataProps> = useMemo(
  //   () => ({
  //     grid: [['firstName', 'lastName', 'status']],
  //     titleKeys: [
  //       {
  //         value: isAdmin ? 'role' : 'companyRole',
  //         span: undefined,
  //         className: 'role-tag',
  //         order: 2,
  //       },
  //       {
  //         value: 'email',
  //         span: undefined,
  //         className: 'text-ellipsis',
  //         order: 1,
  //       },
  //     ],
  //   }),
  //   [currentUserRole],
  // );
  const onShowInvitationLinkClick = (userInfo: IUser) => {
    setSelectedUser(userInfo);
  };

  const onResendInvitationClick = (userInfo: IUser) => {
    const email = userInfo?.email || '';
    const role = userInfo?.role || RoleEnum.CLIENT;
    const userServiceTypes = userInfo?.company?.serviceTypes || [];
    setResendInviteLoadings((c) => ({ ...c, [userInfo.id]: true }));
    AuthService.reInviteUser({ email, role, serviceTypes: userServiceTypes.map((s) => ({ id: s.id })) })
      .then(() => {
        notification.success({
          message: `Invitation has been resent to ${email}!`,
          duration: 2,
        });
        refetchRef.current?.();
      })
      .catch((err: Error) => {
        console.log('err', err);
        notification.error({
          message: `Sending invitation to ${email} failed!`,
          duration: 2,
        });
      })
      .finally(() => {
        setResendInviteLoadings((c) => ({ ...c, [userInfo.id]: false }));
      });
  };

  const originalColumns: ColumnsType<TableDataProps> = [
    {
      title: 'Role',
      dataIndex: isClient ? 'companyRole' : 'role',
      sorter: true,
      render: (role: RoleEnum | CompanyRoleEnum) => {
        const tagProps = getRoleTagProps(role);
        return (
          <Tag color={tagProps.color} style={{ margin: 0, width: 70, textAlign: 'center' }}>
            {tagProps.text}
          </Tag>
        );
      },
    },
    {
      title: 'First Name',
      dataIndex: 'firstName',
      sorter: true,
      render: (text: string) => <span className='gx-font-weight-medium'>{text || NULL_RENDER}</span>,
    },
    {
      title: 'Last Name',
      dataIndex: 'lastName',
      sorter: true,
      render: (text: string) => <span className='gx-font-weight-medium'>{text || NULL_RENDER}</span>,
    },
    {
      title: 'Email',
      dataIndex: 'email',
      render: (text: string) => <span className='break-all'>{text || NULL_RENDER}</span>,
      sorter: true,
    },
    {
      title: isAdmin ? 'Is Verified' : '',
      dataIndex: 'isVerified',
      sorter: !!isAdmin,
      render: (isVerified: boolean, record) => {
        const { role } = record;
        const iconProps = isVerified
          ? { color: '#81D742', class: 'icon-check-circle-o' }
          : { color: 'red', class: 'icon-close-circle' };
        return role === RoleEnum.NOTARY ? (
          <div className=''>
            <i className={`gx-fs-xxl icon ${iconProps.class}`} style={{ color: iconProps.color }} />
          </div>
        ) : null;
      },
    },
    {
      title: 'Status',
      dataIndex: 'status',
      sorter: true,
      render: (text: UserStatusEnum, record) => (
        <div className='users-table-status-column-container'>
          <span style={{ color: getStatusColor(text) }}>{text}</span>
          {text === UserStatusEnum.SENT && (
            <div className='users-interactions-container'>
              <Tooltip title='Resend Invitation'>
                <div>
                  <ButtonWithSpinner
                    onClick={(e) => {
                      e.stopPropagation();
                      onResendInvitationClick(record);
                    }}
                    width='50px'
                    isLoading={resendInviteLoadings?.[record.id]}
                    className='gx-m-0'
                    buttonType='text'
                    bgColorOnHover='transparent'
                    borderColor='transparent'
                    spinnerColor='lightgrey'>
                    <div className='gx-d-flex gx-align-items-center'>
                      <IconComponent name='transfer' color='#038fde' />
                    </div>
                  </ButtonWithSpinner>
                </div>
              </Tooltip>
              <Tooltip title='Copy invite link'>
                <div>
                  <ButtonWithSpinner
                    onClick={(e) => {
                      e.stopPropagation();
                      refetchRef.current?.();
                      onShowInvitationLinkClick(record);
                    }}
                    width='50px'
                    className='gx-m-0'
                    buttonType='text'
                    bgColorOnHover='transparent'
                    borderColor='transparent'
                    spinnerColor='lightgrey'>
                    <div className='gx-d-flex gx-align-items-center'>
                      <IconComponent name='link' color='#038fde' />
                    </div>
                  </ButtonWithSpinner>
                </div>
              </Tooltip>
            </div>
          )}
        </div>
      ),
      // filters: [
      //   { text: USER_STATUS.ACTIVE, value: USER_STATUS.ACTIVE },
      //   { text: USER_STATUS.SENT, value: USER_STATUS.SENT },
      //   { text: USER_STATUS.DISABLED, value: USER_STATUS.DISABLED },
      // ],
    },
  ];

  const dataMapper = React.useCallback(
    (u: IUser): TableDataProps => ({
      ...u,
      key: u.id,
      status: u.status,
    }),
    [],
  );

  const { refetch, ...tableProps } = useTableGetUsers({
    columns: originalColumns,
    dataMapper,
    queryProps: {
      variables: {
        state: query?.state,
        locationIds: query?.location ? [query.location] : undefined,
      },
    },
  });

  refetchRef.current = refetch;

  const [createUserModalVisible, setVisible] = useState(false);

  const hideModalOnClick = useCallback(() => {
    setVisible(false);
  }, []);

  const showModalOnClick = useCallback(() => {
    setVisible(true);
  }, []);

  const onCloseInvitationLinkModal = () => {
    setSelectedUser(undefined);
  };

  const mobileThreshold = 575;
  return (
    // <div className='gx-main-content-wrapper'>
    //   <ContainerHeader title='Users &amp; Roles'>
    //     <CreateUserButton onAddUserButtonClick={showModalOnClick} />
    //   </ContainerHeader>
    //   <CreateUserModal createUserModalVisible={createUserModalVisible} onCloseModal={hideModalOnClick} refetchUserData={refetch} />
    //   <UsersList {...tableProps} nullRender={NULL_RENDER} mobileConfig={mobileConfig} widthThreshold={575} />
    // </div>
    <>
      <DefaultModal
        props={{
          visible: !!selectedUser,
          title: 'Invitation Link',
          onCancel: onCloseInvitationLinkModal,
          onOk: onCloseInvitationLinkModal,
        }}>
        <div>
          <p>
            <span>Go to the following link to set up the account for user </span>
            <span className='gx-font-weight-medium'>{selectedUser?.email}</span>
          </p>
          <div>
            <InputComponent name='inviteUrl' value={selectedUser?.inviteUrl} />
          </div>
        </div>
      </DefaultModal>
      <BaseStructure
        mobileThreshold={mobileThreshold}
        header={`${routeDisplayValue.text} (${tableProps.meta?.itemCount || 0})`}
        headerIconName={routeDisplayValue.iconClass}
        leftSideProps={{ mobileToggleIconStyle: { color: !isEmpty(query) ? '#038fde' : undefined } }}
        hideLeftBar={slideInVisible}
        headerStyle={{ flexWrap: 'wrap' }}
        headerButton={<CreateUserButton onAddUserButtonClick={showModalOnClick} />}
        headerSide={
          <div className='gx-d-inline-block gx-w-100' style={{ maxWidth: 400 }}>
            <SearchBarSuggestion
              placeholder='Search by User, Location, Company...'
              entities={[SearchScopeEnum.COMPANY, SearchScopeEnum.LOCATION, SearchScopeEnum.USER]}
            />
          </div>
        }
        headerBelow={<Filter />}>
        <PageWithTableContainer>
          <CreateUserModal visible={createUserModalVisible} onCloseModal={hideModalOnClick} refetchUserData={refetch} />
          <UsersList
            {...tableProps}
            refetchUsers={refetch}
            nullRender={NULL_RENDER}
            // mobileConfig={mobileConfig}
            widthThreshold={575}
            changeSlideInState={setSlideInVisible}
            slideInVisible={slideInVisible}
            onResendInvitationClick={onResendInvitationClick}
            onShowInvitationLinkClick={onShowInvitationLinkClick}
          />
        </PageWithTableContainer>
      </BaseStructure>
    </>
  );
};
export default React.memo(Users);
