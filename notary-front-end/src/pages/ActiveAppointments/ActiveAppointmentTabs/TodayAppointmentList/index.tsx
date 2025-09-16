import PaginationComponent from 'components/AppointmentCommon/PaginationComponent';
import CircularProgress from 'components/CircularProgress';
import EmptyData from 'components/common/EmptyData';
import deviceSizes from 'constants/deviceSizes';
import { useQueryGetAppointmentsForNotary } from 'hooks/apollo/queries/Appointments/useGetAppointmentsForNotary';
import { useQueryParamsAsKeyValuePair } from 'hooks/useQueryParams';
import useWindowSize from 'hooks/useWindowSize';
import moment from 'moment';
import React, { useCallback } from 'react';
import { useHistory } from 'react-router';
// import {
//   GET_ACTIVE_APPOINTMENTS_FOR_NOTARY,
// } from 'services/graphql/queries/appointment.query';
import type { GeneralFunction } from 'types/common';
import { OrderEnum } from 'types/common';
import type { ITransactionType } from 'types/services';
import { getNewQueryString } from 'utils';

import TodayAppointment from './TodayAppointment';

const TodayAppointmentList: React.FC<{
  transactionTypesData: ITransactionType[];
  isAppointmentChange: boolean;
  editAppointmentClick: GeneralFunction;
  deleteAppointmentClick: GeneralFunction;
}> = ({ transactionTypesData, isAppointmentChange, editAppointmentClick, deleteAppointmentClick }) => {
  const mobileThreshold = deviceSizes.numbers.md;
  const { isMobile } = useWindowSize(mobileThreshold);
  const queryObject = useQueryParamsAsKeyValuePair();
  const history = useHistory();
  const { location } = history;

  const queryVariables = {
    fromDate: moment().startOf('day').toISOString(),
    toDate: moment().endOf('day').toISOString(),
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

  React.useEffect(() => {
    refetchAppointmentsData();
  }, [isAppointmentChange]);

  const appointmentsMeta = appointmentsData?.findAppointmentEntity.meta;
  const appointments = appointmentsData?.findAppointmentEntity.data;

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
        <>
          <div className={`appointments-section ${isMobile ? 'mobile' : 'desktop'}`}>
            {!!appointments && appointments.length > 0 ? (
              appointments.map((appointment) => (
                <TodayAppointment
                  transactionTypesData={transactionTypesData}
                  key={appointment.id}
                  appointment={appointment}
                  isMobile={isMobile}
                  refetchAppointmentData={refetchAppointmentsData}
                  editAppointmentClick={editAppointmentClick}
                  deleteAppointmentClick={deleteAppointmentClick}
                />
              ))
            ) : (
              <EmptyData />
            )}
          </div>
          <PaginationComponent
            page={queryObject?.page}
            loading={fetchAppointmentsDataLoading}
            total={appointmentsMeta?.itemCount}
            onPageChange={onPageChange}
          />
        </>
      )}
    </div>
  );
};

export default React.memo(TodayAppointmentList);
