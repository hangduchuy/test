/* eslint-disable no-case-declarations */
// import CircularProgress from 'components/CircularProgress';
import ROUTES from 'constants/route';
import { useQueryGetDashboardAppointmentCountForClient } from 'hooks/apollo/queries/Dashboard/useGetDashboardAppointmentCountForClient';
import { useLazyQueryGetDashboardDataForAdmin } from 'hooks/apollo/queries/Dashboard/useGetDashboardDataForAdmin';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import React, { useEffect, useMemo } from 'react';
import { Redirect } from 'react-router-dom';
import { AppointmentStatus } from 'services/graphql/_generated_/hooks-types';
import { RoleEnum } from 'types/user';

import DashboardCard from './components/DashboardCard';
import InactiveUsersCard from './components/InactiveUsersCard';
import WithoutNotaryTransactionsCard from './components/WithoutNotaryTransactionsCard';

const Dashboard: React.FC = () => {
  const { role } = useCurrentLoggedInUser();

  const [getAdminDataCount, { loading, data }] = useLazyQueryGetDashboardDataForAdmin({
    fetchPolicy: 'cache-and-network',
  });

  const { data: requestedAppointmentData, loading: requestedAppointmentLoading } =
    useQueryGetDashboardAppointmentCountForClient({
      variables: {
        status: AppointmentStatus.REQUESTED,
      },
      skip: role !== RoleEnum.CLIENT,
    });

  const { data: acceptedAppointmentData, loading: acceptedAppointmentLoading } =
    useQueryGetDashboardAppointmentCountForClient({
      variables: {
        status: AppointmentStatus.APPROVED,
      },
      skip: role !== RoleEnum.CLIENT,
    });

  useEffect(() => {
    if (role === RoleEnum.ADMIN) {
      getAdminDataCount({
        variables: {
          isVerified: false,
          role: RoleEnum.NOTARY,
          // withoutNotary: true,
        },
      });
    }
  }, [role]);

  const CardsComponents = useMemo(() => {
    switch (role) {
      case RoleEnum.ADMIN:
        return (
          <>
            <InactiveUsersCard loading={loading} count={data?.findUserEntity.meta.itemCount || 0} />
            <WithoutNotaryTransactionsCard loading={loading} count={data?.findTransactionEntity.meta.itemCount || 0} />
          </>
        );

      case RoleEnum.CLIENT:
        const requestedAppointmentCounts = requestedAppointmentData?.findAppointmentEntity.meta.itemCount || 0;
        const acceptedAppointmentCounts = acceptedAppointmentData?.findAppointmentEntity.meta.itemCount || 0;
        return (
          <>
            <DashboardCard
              loading={requestedAppointmentLoading}
              title='Requested Appointments'
              style={{ background: 'linear-gradient(325deg, #45d1e6 0%, #4363c6 100%)' }}
              styleName='gx-blue-cyan-gradient'
              text={
                requestedAppointmentCounts > 1
                  ? `${requestedAppointmentCounts} Appointments`
                  : `${requestedAppointmentCounts} Appointment`
              }
              route='/'

              // route={ROUTES.APPOINTMENTS}
              // search='?tab=REQUESTED'
            />
            <DashboardCard
              loading={acceptedAppointmentLoading}
              styleName='gx-pink-purple-gradient'
              style={{ background: '#564093' }}
              text={
                acceptedAppointmentCounts > 1
                  ? `${acceptedAppointmentCounts} Appointments`
                  : `${acceptedAppointmentCounts} Appointment`
              }
              title='Approved Appointments'
              route='/'

              // route={ROUTES.APPOINTMENTS}
              // search='?tab=APPROVED'
            />
          </>
        );

      case RoleEnum.NOTARY:
        return <Redirect to={ROUTES.ACTIVE_APPOINTMENTS} />;

      case RoleEnum.SIGNATORY:
        return <Redirect to={ROUTES.ACTIVE_APPOINTMENTS} />;

      default:
        return <h1>Upcoming feature</h1>;
    }
  }, [
    role,
    loading,
    data,
    acceptedAppointmentLoading,
    acceptedAppointmentData,
    requestedAppointmentLoading,
    requestedAppointmentData,
  ]);

  return <div className='gx-main-content-wrapper gx-d-flex gx-flex-row'>{CardsComponents}</div>;
};

export default Dashboard;
