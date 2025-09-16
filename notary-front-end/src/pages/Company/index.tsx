import { Col } from 'antd';
import CircularProgress from 'components/CircularProgress';
import GeneralInformation from 'components/Company/GeneralInformation';
import { ProfileIcon } from 'components/ProfileContent/styled';
import { useQueryGetSingleCompany } from 'hooks/apollo/queries/Company/useGetSingleCompany';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import React from 'react';

const Company: React.FC = () => {
  const { company: companyState } = useCurrentLoggedInUser();
  const { loading, data, refetch } = useQueryGetSingleCompany({
    variables: {
      id: companyState?.id,
    },
  });

  const company = data?.findOneCompanyEntity;

  // useEffect(() => {
  //   dispatch(UserAction.updateUserSuccess({ company }));
  // }, [company]);

  // if (loading) return <CircularProgress />;
  // todo: error 500 page
  // if (error) return <ServerError />;
  // if (error) return <div><ContentHeader titleId='contactInformation' /></div>;

  return (
    <div className='p-6'>
      <div className='m-0 flex items-center text-lg font-medium capitalize'>
        <Col>
          <ProfileIcon className='icon icon-home' />
        </Col>
        <Col>
          <span>Company</span>
        </Col>
        <Col>
          <div className='save-company-button ml-5' />
        </Col>
      </div>
      {loading && <CircularProgress />}
      {!loading && (
        <div className='max-w-lg p-6'>
          <GeneralInformation
            company={company}
            refetchCompanyData={refetch}
            btnContainerQuerySelector='.save-company-button'
          />
        </div>
      )}
    </div>
  );
};

export default Company;
