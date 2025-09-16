import DefaultAppointmentListDesign from 'components/AppointmentCommon/DefaultAppointmentListDesign';
import PaginationComponent from 'components/AppointmentCommon/PaginationComponent';
import CircularProgress from 'components/CircularProgress';
import deviceSizes from 'constants/deviceSizes';
import { useQueryGetAppointmentsForNotary } from 'hooks/apollo/queries/Appointments/useGetAppointmentsForNotary';
import { useQueryParamsAsKeyValuePair } from 'hooks/useQueryParams';
import useWindowSize from 'hooks/useWindowSize';
import moment from 'moment';
import React, { useCallback, useEffect } from 'react';
import { useHistory } from 'react-router';
// import {
//   GET_ACTIVE_APPOINTMENTS_FOR_NOTARY,
// } from 'services/graphql/queries/appointment.query';
import type { GeneralFunction } from 'types/common';
import { OrderEnum } from 'types/common';
import type { ITransactionType } from 'types/services';
import { getNewQueryString } from 'utils';

import FutureAppointment from './FutureAppointment';

const FutureAppointmentList: React.FC<{
  transactionTypesData?: ITransactionType[];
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
    fromDate: moment().endOf('day').toISOString(),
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

  useEffect(() => {
    refetchAppointmentsData();
  }, [isAppointmentChange]);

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
        <div className={`appointments-section ${isMobile ? 'mobile' : 'desktop'}`}>
          <DefaultAppointmentListDesign appointments={appointments}>
            {(app) => (
              <FutureAppointment
                appointment={app}
                key={app.id}
                transactionTypesData={transactionTypesData}
                refetchAppointmentData={refetchAppointmentsData}
                editAppointmentClick={editAppointmentClick}
                deleteAppointmentClick={deleteAppointmentClick}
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

export default FutureAppointmentList;
