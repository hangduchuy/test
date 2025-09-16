import { Col, Row } from 'antd';
import CircularProgress from 'components/CircularProgress';
import Address from 'components/Company/Address';
import GeneralInformation from 'components/Company/GeneralInformation';
import ContentHeader from 'components/ProfileContent/ContentHeader';
import { CustomProfileTabs, ProfileIcon, TabArrowIcon, TabContainerStyled } from 'components/ProfileContent/styled';
import AddressInfo from 'components/ProfileContent/TabBarButtonContent/AddressInfo';
import CompanyInfo from 'components/ProfileContent/TabBarButtonContent/CompanyInfo';
import TabPane from 'components/Tab/TabPane';
import { useQueryGetSingleCompany } from 'hooks/apollo/queries/Company/useGetSingleCompany';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import React, { useCallback, useState } from 'react';

const tabs = [
  { title: 'General Information', component: GeneralInformation, tabbarHeader: CompanyInfo },
  { title: 'Address', component: Address, tabbarHeader: AddressInfo },
];
const Company: React.FC = () => {
  const [toggle, setToggle] = useState(false);
  // const [mutateUser] = useMutation(UPDATE_USER);

  const { company: companyState } = useCurrentLoggedInUser();
  const { loading, data, refetch } = useQueryGetSingleCompany({
    variables: {
      id: companyState?.id,
    },
  });

  // query userReview {filter: userId}
  // const { loading: userReviewLoading, error: userReviewError, data: userReviewData } = useQuery<{ findOneUserEntity: IUser }>(, {
  //   variables: {
  //     email,
  //   },
  // });

  const company = data?.findOneCompanyEntity;

  // useEffect(() => {
  //   dispatch(UserAction.updateUserSuccess({ company }));
  // }, [company]);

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
              <span className='title'>{tab.title}</span>
              <TabArrowIcon className='icon icon-charvlet-right' />
            </div>
            <div className='tab-content-body'>
              <tab.tabbarHeader company={company} />
            </div>
          </div>
        }
        key={index}>
        <div style={{ height: '100%' }}>
          <ContentHeader toggle={toggle} toggleMenu={onMenuClick}>
            <span>{tab.title}</span>
          </ContentHeader>
          {loading ? (
            <CircularProgress />
          ) : (
            <TabContainerStyled
              onClick={handleTabClick}
              style={{ paddingLeft: 25, paddingRight: 25 }}
              className={`${limitWidthExceptionTitles.includes(tab.titleId) ? '' : 'gx-tab-content-container'}`}>
              <tab.component
                btnContainerQuerySelector={`.custom-tabs-content-${index} .gx-tab-content-header`}
                refetchCompanyData={refetch}
                company={company}
              />
            </TabContainerStyled>
          )}
        </div>
      </TabPane>
    ),
    [company, toggle],
  );
  // if (loading) return <CircularProgress />;
  // todo: error 500 page
  // if (error) return <ServerError />;
  // if (error) return <div><ContentHeader titleId='contactInformation' /></div>;

  return (
    <div className='gx-profile-tabs'>
      <CustomProfileTabs tabPosition='left' defaultActiveKey='0' $displayMenu={toggle} onTabClick={handleTabClick}>
        <TabPane
          key='-1'
          tab={
            <Row align='middle' className='gx-mx-0 tab-header'>
              <Col>
                <ProfileIcon className='icon icon-home' />
              </Col>
              <Col>
                <span>Company</span>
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

export default Company;
