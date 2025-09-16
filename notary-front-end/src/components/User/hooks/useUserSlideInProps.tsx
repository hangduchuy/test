import { useMutation } from '@apollo/client';
import { Col, notification, Row, Tabs } from 'antd';
import CircularProgress from 'components/CircularProgress';
import ButtonWithSpinner from 'components/common/ButtonWithSpinner';
// import { ConfirmButton } from 'components/common/DefaultFormButton';
import IconComponent from 'components/common/IconComponent';
import BaseLayout from 'components/User/UsersList/UserDetailDrawer/BaseLayout';
import FileListDrawer from 'components/User/UsersList/UserDetailDrawer/FileListDrawer';
import getTabs from 'components/User/UsersList/UserDetailDrawer/getTabs';
import {
  BackButtonStyled,
  RejectAndRequestButtonContainerStyled,
  ReviewActionButtonStyled,
  UserDrawerTabStyled,
} from 'components/User/UsersList/UserDetailDrawer/styled';
import { useQueryGetServiceTypes } from 'hooks/apollo/queries/ServiceTypes/useGetServiceTypes';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import { useQueryGetSingleUser } from 'hooks/apollo/queries/Users/useGetSingleUser';
import { t } from 'i18next';
import ServerError from 'pages/Errors/ServerError';
import React, { useEffect, useMemo, useState } from 'react';
import { ENABLE_USER, UPDATE_USER } from 'services/graphql/mutations/users';
import type { IDocumentType } from 'types/user';
import { CompanyRoleEnum, RoleEnum, UserStatusEnum } from 'types/user';
import { ReviewStatus } from 'types/userReview';
import type { ITabsData, IUserDetailDrawerProps } from 'types/UserTable';
import { defaultNotification } from 'utils';
import { useUserReviewResolvers } from 'utils/userReviewResolvers';

const { TabPane } = Tabs;

export const useUserSlideInProps = ({ onClose, selectedUserId, refetchUsers }: IUserDetailDrawerProps) => {
  const [disableUserWarning, setDisableUserWarning] = useState<string>();
  const [activeTabKey, setActiveTabKey] = useState<string>('0');
  // used when choose to view a document card from notary/bond & commission tab
  const [activeDocument, setActiveDocument] = useState<IDocumentType>();
  const [reviewComments, setReviewComments] = useState<Record<string, string>>();
  const currentLoggedInUser = useCurrentLoggedInUser();
  const currentLoggedInUserRole = currentLoggedInUser.role;
  const currentUserId = currentLoggedInUser.id;

  useEffect(() => {
    setActiveTabKey('0');
  }, [selectedUserId]);

  // this state is only for user CLIENT that has ability to update other user's info
  // const [userInputValues, setUserInputValues] = useState({});

  const [updateUser, { loading: updateUserLoading }] = useMutation(UPDATE_USER);
  const [enableUser, { loading: enableUserLoading }] = useMutation(ENABLE_USER);
  const { loading, error, data, refetch } = useQueryGetSingleUser({
    skip: !selectedUserId,
    variables: {
      id: selectedUserId,
    },
  });

  const userInfo = data?.findOneUserEntity;

  const canUserDisable = useMemo(() => {
    if (selectedUserId === currentLoggedInUser.id) return false;
    if (currentLoggedInUserRole === RoleEnum.ADMIN || currentLoggedInUser.companyRole === CompanyRoleEnum.ADMIN) {
      return true;
    }
    if (
      // check if regular client user has location admin right to be able to disable the selected user
      currentLoggedInUser.usersLocations?.some(
        (currentUserLocation) =>
          userInfo?.usersLocations?.find((userLocation) => userLocation.location.id === currentUserLocation.id) &&
          currentUserLocation.manageUsersPermission,
      )
    ) {
      return true;
    }
    return false;
  }, [currentLoggedInUser, selectedUserId, userInfo]);

  const components = useMemo(() => {
    if (userInfo) return getTabs(userInfo, currentLoggedInUser);
    return [];
  }, [userInfo]);

  const { data: serviceTypeData } = useQueryGetServiceTypes();

  const serviceTypes = serviceTypeData?.findServiceTypeEntity.data;

  const isUserDisabled = userInfo?.status === UserStatusEnum.DISABLED;

  const disableUserWarningText = useMemo(() => {
    const role = userInfo?.role;
    if (!role) return '';
    if (role === RoleEnum.CLIENT) {
      const transactionsQty = userInfo?.createdTransactions?.reduce(
        (acc, transaction) => acc + (transaction?.appointments?.length || 0),
        0,
      );
      return `Are you sure you want to disable this user?${
        transactionsQty ? `This user still has ${transactionsQty} transactions left` : ''
      }`;
    }
    return 'Are you sure you want to disable this user?';
  }, [userInfo]);

  const onDrawerClose = () => {
    onClose?.();
    setActiveDocument(undefined);
    setActiveTabKey('0');
    setReviewComments(undefined);
  };

  const onTabClick = (key: string) => {
    setActiveTabKey(key);
  };

  const generateTabContents = (component: ITabsData, index: number) => {
    if (!userInfo) return null;
    return (
      <TabPane tab={t(`userProfile.${component.titleId}` as any)} key={index}>
        <BaseLayout style={currentLoggedInUserRole === RoleEnum.CLIENT ? { padding: 0 } : undefined}>
          <component.Component
            serviceTypes={serviceTypes}
            setActiveDocument={setActiveDocument}
            user={userInfo}
            refetchUserData={refetch}
          />
        </BaseLayout>
      </TabPane>
    );
  };

  // get mutations
  const { createOrUpdate } = useUserReviewResolvers();
  const { mutation: createOrUpdateUserReviewMutation, loading: mutationLoading } = createOrUpdate || {};
  // const updateUser
  // const { id: currentUserId } = useCurrentLoggedInUser();

  const commonReviewActionButtonClick = async (status: ReviewStatus) => {
    try {
      await createOrUpdateUserReviewMutation?.({
        user: selectedUserId,
        status,
        details: reviewComments || {},
      });
      notification.success({
        message: 'Review user profile successfully!',
        duration: 2,
      });
      onDrawerClose();
      refetchUsers?.();
    } catch (err) {
      console.log('ERROR', err);
      notification.error({
        message: 'Review failed! Please try again.',
        duration: 2,
      });
    } finally {
      setReviewComments(undefined);
    }
  };

  const onApproveButtonClick = () => {
    commonReviewActionButtonClick(ReviewStatus.APPROVED);
  };

  const onRejectButtonClick = () => {
    commonReviewActionButtonClick(ReviewStatus.REJECTED);
  };

  const onRequestChangeButtonClick = () => {
    commonReviewActionButtonClick(ReviewStatus.CHANGE_REQUESTED);
  };

  // const SlideInContent = useCallback(() => {
  //   if (error) return <ServerError />;

  //   if (activeDocument) {
  //     return <FileListDrawer activeDocument={activeDocument} />;
  //   }
  //   return (
  //     <>
  //       {loading && <CircularProgress />}
  //       {!loading && !!data && (
  //         <UserDrawerTabStyled
  //           onTabClick={(key) => {
  //             onTabClick(key);
  //           }}
  //           // renderTabBar={(props) => {
  //           //   const tabPanes = props.panes;
  //           //   return (
  //           //     <div className='gx-mx-0 gx-px-2'>
  //           //       <Row className='gx-mx-0' style={{ flexWrap: 'nowrap', overflow: 'auto' }}>
  //           //         {tabPanes.map((tab: any, index: number) => (
  //           //           <NavTabContainerStyled
  //           //             $active={tab.key === activeTabKey}
  //           //             // $width={`${100 / tabPanes.length}%`}
  //           //             $isFirst={index === 0}
  //           //             onClick={() => onTabClick(tab.key)}
  //           //             key={tab.key}>
  //           //             {tab.props.tab}
  //           //           </NavTabContainerStyled>
  //           //         ))}
  //           //       </Row>
  //           //     </div>
  //           //   );
  //           // }}
  //           activeKey={activeTabKey}>
  //           {components.map(generateTabContents)}
  //         </UserDrawerTabStyled>
  //       )}
  //     </>
  //   );
  // }, [activeDocument, loading, data, activeTabKey]);

  const onBackFromDocumentViewButtonClick = () => {
    setActiveDocument(undefined);
  };

  const onDisableUserButtonClick = () => {
    setDisableUserWarning('disable');
  };

  const onEnableUserButtonClick = () => {
    setDisableUserWarning('re-enable');
  };

  const DrawerTitle = activeDocument ? (
    <div>
      <BackButtonStyled className='gx-mb-0' onClick={onBackFromDocumentViewButtonClick}>
        <Row justify='center' align='middle' className='gx-m-0'>
          <IconComponent name='chevron-left' />
        </Row>
      </BackButtonStyled>
      <span className='gx-mr-3 gx-text-grey'>{activeDocument?.details.company || activeDocument?.details.county}</span>
    </div>
  ) : (
    <div className='gx-d-flex gx-align-items-center'>
      <span className='gx-text-grey gx-font-weight-bold'>
        {userInfo?.firstName ? `${userInfo?.firstName} ${userInfo?.lastName}` : 'User Info'}
      </span>
      {canUserDisable && (
        <div className='gx-ml-2'>
          <ButtonWithSpinner
            isLoading={updateUserLoading || enableUserLoading}
            bgColor='transparent'
            onClick={isUserDisabled ? onEnableUserButtonClick : onDisableUserButtonClick}
            buttonType='text'
            color='red'
            height='19px'
            spinnerColor='#038fde'
            width='auto'>
            {isUserDisabled ? 'Enable User' : 'Disable User'}
          </ButtonWithSpinner>
        </div>
      )}
      {/* <div className='gx-ml-2'>
        <ConfirmButton>Save</ConfirmButton>
      </div> */}
    </div>
  );

  const isUserNotVerified =
    selectedUserId !== currentUserId && !userInfo?.isVerified && userInfo?.role === RoleEnum.NOTARY;
  const userStatus = userInfo?.status;

  const onCancelDisableUserWarning = () => {
    setDisableUserWarning(undefined);
  };

  const onConfirmDisableUserWarning = async () => {
    setDisableUserWarning(undefined);
    try {
      await updateUser({
        variables: {
          filter: {
            id: selectedUserId,
          },
          updatedDoc: {
            status: UserStatusEnum.DISABLED,
            forceUpdate: true,
          },
        },
      });
      defaultNotification({ success: 'Disable user successfully!' });
      refetchUsers?.();
    } catch (err) {
      defaultNotification({ failure: 'Something went wrong! Please try again.' });
    }
  };

  const onConfirmEnableUserWarning = async () => {
    setDisableUserWarning(undefined);
    try {
      await enableUser({
        variables: {
          id: selectedUserId,
        },
      });
      defaultNotification({ success: 'Enable user successfully!' });
      refetchUsers?.();
    } catch (err) {
      defaultNotification({ failure: 'Something went wrong! Please try again.' });
    }
  };

  const isDisableUser = disableUserWarning === 'disable';

  return {
    alertProps: {
      show: !!disableUserWarning,
      error: isDisableUser,
      warning: !isDisableUser,
      showCancel: true,
      confirmBtnText: 'Confirm',
      confirmBtnBsStyle: 'error',
      cancelBtnText: 'Cancel',
      title: isDisableUser ? disableUserWarningText : 'Re-enable this user?',
      onConfirm: isDisableUser ? onConfirmDisableUserWarning : onConfirmEnableUserWarning,
      onCancel: onCancelDisableUserWarning,
      focusConfirmBtn: true,
    },
    slideInProps: {
      children: (() => {
        if (error) return <ServerError />;

        if (activeDocument) {
          return <FileListDrawer activeDocument={activeDocument} />;
        }
        return (
          <>
            {loading && <CircularProgress />}
            {!loading && !!data && (
              <UserDrawerTabStyled
                onTabClick={(key) => {
                  onTabClick(key);
                }}
                // renderTabBar={(props) => {
                //   const tabPanes = props.panes;
                //   return (
                //     <div className='gx-mx-0 gx-px-2'>
                //       <Row className='gx-mx-0' style={{ flexWrap: 'nowrap', overflow: 'auto' }}>
                //         {tabPanes.map((tab: any, index: number) => (
                //           <NavTabContainerStyled
                //             $active={tab.key === activeTabKey}
                //             // $width={`${100 / tabPanes.length}%`}
                //             $isFirst={index === 0}
                //             onClick={() => onTabClick(tab.key)}
                //             key={tab.key}>
                //             {tab.props.tab}
                //           </NavTabContainerStyled>
                //         ))}
                //       </Row>
                //     </div>
                //   );
                // }}
                activeKey={activeTabKey}>
                {components.map(generateTabContents)}
              </UserDrawerTabStyled>
            )}
          </>
        );
      })(),
      onClose: onDrawerClose,
      title: (
        <Row className='' justify='end' align='middle'>
          <Col span={24}>
            <span>{DrawerTitle}</span>
          </Col>
          {isUserNotVerified && !isUserDisabled && (
            <Col span={24}>
              <Row style={{ marginTop: 15 }}>
                {/* {!isUserDisabled && (
          <RejectAndRequestButtonContainerStyled span={8} className='gx-px-1'>
            <ReviewActionButtonStyled
              width='100%'
              onClick={onRejectButtonClick}
              className='gx-m-0 gx-mr-2'
              isLoading={mutationLoading}
              $isRejectButton
              spinnerColor='#f5222d'
              buttonType='default'
              danger>
              Disable
            </ReviewActionButtonStyled>
          </RejectAndRequestButtonContainerStyled>
        )} */}
                {userStatus === UserStatusEnum.ACTIVE ? (
                  <div className='flex pl-4'>
                    <RejectAndRequestButtonContainerStyled className='gx-pr-1'>
                      <ReviewActionButtonStyled
                        width='83px'
                        onClick={onRequestChangeButtonClick}
                        buttonType='default'
                        spinnerColor='#fa8c15'
                        color='#fa8c15'
                        borderColor='#fa8c15'
                        isLoading={mutationLoading}>
                        Request
                      </ReviewActionButtonStyled>
                    </RejectAndRequestButtonContainerStyled>
                    <RejectAndRequestButtonContainerStyled className='gx-px-1'>
                      <ReviewActionButtonStyled
                        width='83px'
                        onClick={onRejectButtonClick}
                        isLoading={mutationLoading}
                        spinnerColor='#f5222d'
                        buttonType='default'
                        borderColor='#f5222d'
                        color='#f5222d'>
                        Reject
                      </ReviewActionButtonStyled>
                    </RejectAndRequestButtonContainerStyled>
                    <Col className='gx-pl-1'>
                      <ReviewActionButtonStyled
                        width='83px'
                        onClick={onApproveButtonClick}
                        color='#038fde'
                        borderColor='#038fde'
                        spinnerColor='#038fde'
                        buttonType='default'
                        isLoading={mutationLoading}>
                        Approve
                      </ReviewActionButtonStyled>
                    </Col>
                  </div>
                ) : (
                  <Col span={24} style={{ color: '#aaaaaa' }}>
                    User hasn&apos;t finished setting up their account
                  </Col>
                )}
              </Row>
            </Col>
          )}
        </Row>
      ),
    },
  };
};
