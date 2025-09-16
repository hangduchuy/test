import { useMutation } from '@apollo/client';
import { Col, Row, Tooltip } from 'antd';
import CircularProgress from 'components/CircularProgress';
import TabPane from 'components/Tab/TabPane';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import { useQueryGetSingleUser } from 'hooks/apollo/queries/Users/useGetSingleUser';
import get from 'lodash/get';
import ServerError from 'pages/Errors/ServerError';
import React, { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { UPDATE_USER } from 'services/graphql/mutations/users';
import { ReviewStatus } from 'types/userReview';

import ContentHeader from './ContentHeader';
import getProfileTabs from './ProfileTabs';
import { CustomProfileTabs, ExclamationIcon, ProfileIcon, TabArrowIcon, TabContainerStyled } from './styled';

export const getNameAndIndexOfAddMoreField: (str: string) => string[] = (str) => {
  const lastIndexOfHyphen = str.lastIndexOf('-');
  const baseName = lastIndexOfHyphen > 0 ? str.substr(0, lastIndexOfHyphen) : str;
  const inputIndex = lastIndexOfHyphen > 0 ? str.substr(lastIndexOfHyphen + 1) : '0';
  return [baseName, inputIndex];
};

const ProfileContent: React.FC = () => {
  const [toggle, setToggle] = useState(false);

  const { t } = useTranslation();

  const [mutateUser] = useMutation(UPDATE_USER);

  const { email } = useCurrentLoggedInUser();
  const userRole = useCurrentLoggedInUser().role;
  const { loading, error, data, refetch } = useQueryGetSingleUser({
    variables: {
      email,
    },
  });

  // query userReview {filter: userId}
  // const { loading: userReviewLoading, error: userReviewError, data: userReviewData } = useQuery<{ findOneUserEntity: IUser }>(, {
  //   variables: {
  //     email,
  //   },
  // });

  const userInfo = get(data, 'findOneUserEntity');

  const tabs = getProfileTabs(userRole);

  const onMenuClick = () => {
    setToggle((prevToggle) => !prevToggle);
  };

  const handleTabClick = useCallback(() => {
    setToggle(false);
  }, []);

  const limitWidthExceptionTitles = ['notaryCommissions', 'bondAndInsurance'];

  const renderTabComponents = useCallback(
    (tab, index) => (
      <TabPane
        tab={
          <div className='tab-content'>
            <div className='tab-content-header'>
              <span className='title'>{t(`userProfile.${tab.titleId}` as any)}</span>
              <TabArrowIcon className='icon icon-charvlet-right' />
            </div>
            {tab.tabbarHeader && (
              <div className='tab-content-body'>
                <tab.tabbarHeader user={userInfo} />
              </div>
            )}
          </div>
        }
        key={index}>
        <div style={{ height: '100%' }}>
          <ContentHeader titleId={tab.titleId} toggle={toggle} toggleMenu={onMenuClick} />
          <TabContainerStyled
            onClick={handleTabClick}
            style={{ paddingLeft: 25, paddingRight: 25 }}
            className={`${limitWidthExceptionTitles.includes(tab.titleId) ? '' : 'gx-tab-content-container'}`}>
            <tab.component
              btnContainerQuerySelector={`.custom-tabs-content-${index} .gx-tab-content-header`}
              refetchUserData={refetch}
              mutateUser={mutateUser}
              user={userInfo}
              titleId={tab.titleId}
            />
          </TabContainerStyled>
        </div>
      </TabPane>
    ),
    [userInfo, toggle],
  );
  if (loading) return <CircularProgress />;
  // todo: error 500 page
  if (error) return <ServerError />;
  // if (error) return <div><ContentHeader titleId='contactInformation' /></div>;

  const isProfileChangeRequested = userInfo?.reviewsReceived?.some(
    (rev) => rev.status === ReviewStatus.CHANGE_REQUESTED,
  );
  return (
    <div className='gx-profile-tabs'>
      <CustomProfileTabs tabPosition='left' defaultActiveKey='0' $displayMenu={toggle} onTabClick={handleTabClick}>
        <TabPane
          key='-1'
          tab={
            <Row align='middle' className='gx-mx-0 tab-header'>
              <Col>
                <ProfileIcon className='icon icon-profile2' />
              </Col>
              <Col>
                <span>Profile</span>
                {isProfileChangeRequested && (
                  <Tooltip placement='rightTop' title='Change Requested'>
                    <ExclamationIcon className='icon icon-exclamation gx-text-danger' />
                  </Tooltip>
                )}
              </Col>
            </Row>
          }
          disabled
        />
        {tabs.map(renderTabComponents)}
      </CustomProfileTabs>
      {/* <Tab>
        {[1, 2, 3].map((s) => (
          <TabPane tab={s} key={s}>
            {s}
          </TabPane>
        ))}
      </Tab> */}
    </div>
  );
};

export default React.memo(ProfileContent);
