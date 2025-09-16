import { Empty, Pagination, Tabs } from 'antd';
import CircularProgress from 'components/CircularProgress';
import WithSlideInComponent from 'components/WithSlideInComponent';
import { formatDateTimeForDisplay } from 'constants/days';
import { AnimatePresence } from 'framer-motion';
import useSaveScrollPosition from 'hooks/useSaveScrollPosition';
import moment from 'moment';
import React, { useEffect, useMemo, useState } from 'react';
import { useHistory } from 'react-router';
import type { IAppointment } from 'types/appointments';
import { AppointmentNotaryTypeDisplay } from 'types/appointments';
import type { GeneralFunction, IPagination } from 'types/common';
import type { ITransactionType } from 'types/services';
import { getNewQueryString, getUsStates } from 'utils';

import { useQueryParamsObject } from '../../hooks/useQueryParams';
import AppointmentCard from './AppointmentCard';
import AppointmentSlideIn from './AppointmentSlideIn';
import RowTransition from './RowTransition';
import {
  AppointmentCardsListStyled,
  AppointmentsTabContainerStyled,
  EmptyDataContainerStyled,
  TabsStyled,
} from './styled';

const { TabPane } = Tabs;
const AppointmentsTabs: React.FC<{
  isRowTransitionEnabled: boolean;
  setIsRowTransitionEnabled: GeneralFunction;
  appointments?: IAppointment[];
  refetch?: GeneralFunction;
  loading?: boolean;
  appointmentTabsKeyByRole: { key: string; label: string }[];
  meta?: IPagination;
  transactionTypesData?: ITransactionType[];
}> = ({
  appointments,
  refetch,
  loading,
  appointmentTabsKeyByRole,
  meta,
  transactionTypesData,
  isRowTransitionEnabled,
  setIsRowTransitionEnabled,
}) => {
  const history = useHistory();
  const { location } = history;
  const query = useQueryParamsObject();

  const [saveCurrentScrollPos, resetToCurrentScrollPos] = useSaveScrollPosition();

  const [selectedAppointment, setSelectedAppointment] = useState<IAppointment>();

  useEffect(() => {
    if (selectedAppointment) {
      setSelectedAppointment((c) => appointments?.find((ap) => ap.id === selectedAppointment?.id) || c);
    }
  }, [appointments]);

  useEffect(() => {
    if (query?.detail && query?.priorityId && appointments?.[0]?.id === query.priorityId) {
      setSelectedAppointment(appointments?.[0]);
    }
  }, [query?.detail, appointments]);

  // const showNotaryModal = (appointment?: IAppointment) => {
  //   setModalVisible('notary');
  //   if (appointment) setSelectedAppointment(appointment);
  // };

  const onAppointmentCardClick = (appointment: IAppointment) => {
    setSelectedAppointment(appointment);
    saveCurrentScrollPos();
  };

  const handleSlideInClose = () => {
    setSelectedAppointment(undefined);
    resetToCurrentScrollPos();
    const newQueryString = getNewQueryString(location.search, { detail: undefined });
    history.push({
      pathname: location.pathname,
      search: newQueryString,
    });
  };

  const AppointmentCardsList = useMemo(() => {
    const appointmentsJSX =
      appointments &&
      appointments.map((appointment) => (
        <RowTransition key={appointment.id} enable={isRowTransitionEnabled}>
          <AppointmentCard
            transactionTypesData={transactionTypesData}
            onCardClick={onAppointmentCardClick}
            refetch={refetch}
            // showNotaryModal={showNotaryModal}
            appointment={appointment}
          />
        </RowTransition>
      ));

    return (
      <AppointmentCardsListStyled>
        {isRowTransitionEnabled ? (
          <AnimatePresence initial={false}>{appointmentsJSX}</AnimatePresence>
        ) : (
          appointmentsJSX
        )}
        {(!appointments || !appointments.length) && (
          <EmptyDataContainerStyled className='empty-data'>
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
          </EmptyDataContainerStyled>
        )}
      </AppointmentCardsListStyled>
    );
  }, [appointments, isRowTransitionEnabled]);

  const handlePageChange = (page: number) => {
    const newQueryString = getNewQueryString(location.search, { page });
    history.push({
      pathname: location.pathname,
      search: newQueryString,
    });
  };

  const mainContentConverterWhenSlideActive = (appointment: IAppointment) => {
    const appointmentOwner = appointment.transaction?.createdBy;
    const creatorFullName = `${appointmentOwner?.firstName} ${appointmentOwner?.lastName}`;
    const date = moment(appointment.date).format(formatDateTimeForDisplay('|'));
    const duration = `${(appointment.duration || 0) / 3600} h`;
    const { state } = appointment.address;
    return {
      ...appointment,
      clientName: <span className='gx-font-weight-medium'>{creatorFullName}</span>,
      date,
      duration,
      state: getUsStates(state),
    };
  };

  const PaginationComponent =
    !loading && !!appointments?.length ? (
      <div
        className='gx-flex-column gx-justify-content-end gx-align-items-end gx-h-100 gx-mt-2'
        style={{ paddingTop: 10, paddingLeft: 10, paddingRight: 10 }}>
        <Pagination
          total={meta?.itemCount}
          // defaultCurrent={query?.page || 1}
          current={query?.page ? +query.page : 1}
          onChange={handlePageChange}
        />
      </div>
    ) : null;

  const handleTabChange = (key: string) => {
    setIsRowTransitionEnabled(false);
    handleSlideInClose();

    const newQuery = getNewQueryString(location.search, { tab: key, page: 1 });
    history.push({
      pathname: location.pathname,
      search: newQuery,
    });
  };

  return (
    <div className='gx-h-100 gx-w-100 gx-overflow-y-auto'>
      <>
        <AppointmentsTabContainerStyled>
          <TabsStyled
            defaultActiveKey={query?.tab || appointmentTabsKeyByRole[0]?.key || ''}
            activeKey={query?.tab || appointmentTabsKeyByRole[0]?.key}
            onChange={handleTabChange}>
            {appointmentTabsKeyByRole.map((tab) => (
              <TabPane tab={tab.label} key={tab.key}>
                {loading ? (
                  <CircularProgress />
                ) : (
                  <WithSlideInComponent
                    highlightActiveContent
                    activeKey={selectedAppointment?.id}
                    onContentClick={setSelectedAppointment}
                    slideInProps={{
                      children: (
                        <AppointmentSlideIn
                          refetchAppointments={refetch}
                          selectedAppointment={selectedAppointment}
                          // showNotaryModal={showNotaryModal}
                          transactionTypesData={transactionTypesData}
                        />
                      ),
                      onClose: handleSlideInClose,
                      borderedTitle: true,
                      title: (
                        <div className='ant-slideIn-title' style={{ paddingTop: 10 }}>
                          Appointment Detail{' '}
                          {selectedAppointment?.type
                            ? `- ${AppointmentNotaryTypeDisplay[selectedAppointment.type]}`
                            : ''}
                        </div>
                      ),
                    }}
                    slideInVisible={!!selectedAppointment}
                    mainContentDataWhenSlideIn={appointments}
                    displayDataKeysWhenSlideIn={['clientName', 'empty', 'state', 'date', 'date']}
                    mainContentDataConverter={mainContentConverterWhenSlideActive}
                    renderExtraWhenSlideIn={PaginationComponent}>
                    <div className='gx-h-100 gx-overflow-y-auto'>
                      {!loading && AppointmentCardsList}
                      {loading && <CircularProgress />}
                      {PaginationComponent && <div>{PaginationComponent}</div>}
                    </div>
                  </WithSlideInComponent>
                )}
              </TabPane>
            ))}
          </TabsStyled>
        </AppointmentsTabContainerStyled>
      </>
    </div>
  );
};

export default React.memo(AppointmentsTabs);
