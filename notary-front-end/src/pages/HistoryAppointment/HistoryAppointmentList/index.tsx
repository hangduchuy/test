import DefaultAppointmentListDesign from 'components/AppointmentCommon/DefaultAppointmentListDesign';
import PaginationComponent from 'components/AppointmentCommon/PaginationComponent';
import CircularProgress from 'components/CircularProgress';
import deviceSizes from 'constants/deviceSizes';
import { useQueryGetAppointmentsForNotary } from 'hooks/apollo/queries/Appointments/useGetAppointmentsForNotary';
import { useQueryParamsAsKeyValuePair } from 'hooks/useQueryParams';
import useWindowSize from 'hooks/useWindowSize';
import React, { useCallback } from 'react';
import { useHistory } from 'react-router';
import { AssignmentStatus } from 'types/appointmentAssignments';
import type { GeneralFunction } from 'types/common';
import { OrderEnum } from 'types/common';
import type { ITransactionType } from 'types/services';
import { getNewQueryString } from 'utils';

import OverdueAppointment from './OverdueAppointment';

const HistoryAppointmentList: React.FC<{
  transactionTypesData?: ITransactionType[];
  refetchAppointmentData?: GeneralFunction;
}> = ({ transactionTypesData }) => {
  const mobileThreshold = deviceSizes.numbers.md;
  const { isMobile } = useWindowSize(mobileThreshold);
  const queryObject = useQueryParamsAsKeyValuePair();
  const history = useHistory();
  const { location } = history;

  const queryVariables = {
    assignmentStatus: `${AssignmentStatus.REJECTED},${AssignmentStatus.APPROVED}`,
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
              <OverdueAppointment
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

export default HistoryAppointmentList;
