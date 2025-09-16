import CircularProgress from 'components/CircularProgress';
import ServiceList from 'components/ServiceType/ServiceList';
import { useQueryGetServiceTypeByUser } from 'hooks/apollo/queries/ServiceTypes/useGetServiceTypeByUser';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import React from 'react';

const ServiceTypes: React.FC = () => {
  const { data, loading, refetch } = useQueryGetServiceTypeByUser(
    {
      variables: {
        companyId: useCurrentLoggedInUser().company?.id,
      },
    },
    false,
  );

  const services = data?.findServiceTypeByClientCompany?.data;
  return (
    <>
      {!loading && services && <ServiceList services={services} refetch={refetch} />}
      {loading && <CircularProgress />}
    </>
  );
};
export default React.memo(ServiceTypes);
