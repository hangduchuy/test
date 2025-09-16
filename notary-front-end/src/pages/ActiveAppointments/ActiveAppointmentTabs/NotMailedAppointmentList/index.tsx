import DefaultAppointmentListDesign from 'components/AppointmentCommon/DefaultAppointmentListDesign';
import PaginationComponent from 'components/AppointmentCommon/PaginationComponent';
import CircularProgress from 'components/CircularProgress';
import deviceSizes from 'constants/deviceSizes';
import { useQueryGetAppointmentsForNotary } from 'hooks/apollo/queries/Appointments/useGetAppointmentsForNotary';
import { useQueryParamsAsKeyValuePair } from 'hooks/useQueryParams';
import useWindowSize from 'hooks/useWindowSize';
import moment from 'moment';
import React, { useCallback } from 'react';
import { useHistory } from 'react-router';
import { AppointmentStatus } from 'services/graphql/_generated_/hooks-types';
// import {
//   GET_ACTIVE_APPOINTMENTS_FOR_NOTARY,
// } from 'services/graphql/queries/appointment.query';
import { DocumentStatus } from 'types/appointments';
import { OrderEnum } from 'types/common';
import type { ITransactionType } from 'types/services';
import { getNewQueryString } from 'utils';

import NotMailedAppointment from './NotMailedAppointment';

const NotMailedAppointmentList: React.FC<{
  transactionTypesData?: ITransactionType[];
}> = ({ transactionTypesData }) => {
  const mobileThreshold = deviceSizes.numbers.md;
  const { isMobile } = useWindowSize(mobileThreshold);
  const queryObject = useQueryParamsAsKeyValuePair();
  const history = useHistory();
  const { location } = history;

  const queryVariables = {
    toDate: moment().startOf('day').toISOString(),
    status: [AppointmentStatus.APPROVED, AppointmentStatus.COMPLETED, AppointmentStatus.REQUESTED].join(','),
    documentStatus: [
      DocumentStatus.NONE,
      DocumentStatus.SCANNED,
      DocumentStatus.UPLOADED,
      DocumentStatus.ACCEPTED,
      DocumentStatus.REJECTED,
    ].join(','),
    order: {
      date: OrderEnum.ASC,
    },
  };

  const {
    data: appointmentsData,
    refetch: refetchAppointmentsData,
    loading: fetchAppointmentsDataLoading,
  } = useQueryGetAppointmentsForNotary({
    variables: {
      ...queryVariables,
      pagination: { page: parseFloat(queryObject?.page || '1') },
    },
  });

  const appointments = appointmentsData?.findAppointmentEntity.data;
  const appointmentsMeta = appointmentsData?.findAppointmentEntity.meta;

  const onPageChange = useCallback((page: number) => {
    const newQueryString = getNewQueryString(location.search, { page });
    history.push({
      pathname: location.pathname,
      search: newQueryString,
    });
  }, []);

  return (
    <div className={`notary-appointments-wrapper ${isMobile ? 'mobile' : 'desktop'}`}>
      {fetchAppointmentsDataLoading ? (
        <CircularProgress />
      ) : (
        <div className={`appointments-section overdue ${isMobile ? 'mobile' : 'desktop'}`}>
          <DefaultAppointmentListDesign appointments={appointments}>
            {(app) => (
              <NotMailedAppointment
                appointment={app}
                key={app.id}
                transactionTypesData={transactionTypesData}
                refetchAppointmentData={refetchAppointmentsData}
              />
            )}
          </DefaultAppointmentListDesign>
          <PaginationComponent
            page={queryObject?.page}
            loading={fetchAppointmentsDataLoading}
            total={appointmentsMeta?.itemCount}
            onPageChange={onPageChange}
          />
        </div>
      )}
    </div>
  );
};

export default NotMailedAppointmentList;
