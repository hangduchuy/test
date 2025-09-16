import { useMutation } from '@apollo/client';
import { Tabs } from 'antd';
import CreateAppointmentSignatory from 'components/CreateAppointmentSignatory';
import { useQueryParamsAsKeyValuePair } from 'hooks/useQueryParams';
import React, { useMemo, useState } from 'react';
import SweetAlert from 'react-bootstrap-sweetalert';
import { useTranslation } from 'react-i18next';
import { useHistory } from 'react-router';
import { DELETE_APPOINTMENT } from 'services/graphql/mutations/appointments';
import type { IAppointment, IAppointmentState } from 'types/appointments';
import type { GeneralFunction } from 'types/common';
import type { IService, ITransactionType } from 'types/services';
import { ModalTypeEnum } from 'types/transaction';
import { defaultNotification, getNewQueryString } from 'utils';

import { getActiveAppointmentTabs } from './ActiveAppointmentTabs/helpers';

const { TabPane } = Tabs;

const ActiveAppointments: React.FC<{
  transactionTypesData?: ITransactionType[];
  closeAppointmentModal: GeneralFunction;
  showModalOnClick: GeneralFunction;
  appointmentModalVisible?: boolean;
  modalType?: string;
  serviceTypesData?: IService[];
}> = ({
  transactionTypesData = [],
  closeAppointmentModal,
  appointmentModalVisible,
  serviceTypesData,
  showModalOnClick,
  modalType,
}) => {
  const history = useHistory();
  const { t } = useTranslation();

  const { location } = history;
  const queryObject = useQueryParamsAsKeyValuePair();
  const tab = queryObject?.tab;
  const activeAppointmentTabs = useMemo(() => getActiveAppointmentTabs(), []);
  const [selectedAppointment, setSelectedAppointment] = useState<IAppointmentState>();
  const [isAppointmentChange, setAppointmentChange] = useState(false);
  const refetchAppointmentData = () => {
    setAppointmentChange(!isAppointmentChange);
  };
  const editAppointmentClick = (appointment: IAppointment) => {
    showModalOnClick(ModalTypeEnum.EDIT_NOTARY_APPOINTMENT);
    setSelectedAppointment(appointment);
  };
  const deleteAppointmentClick = (appointment: IAppointment) => {
    showModalOnClick(ModalTypeEnum.DELETE_NOTARY_APPOINTMENT);
    setSelectedAppointment(appointment);
  };

  const handleCloseAppointmentModal = () => {
    setSelectedAppointment(undefined);
    closeAppointmentModal();
  };
  const [deleteAppointment] = useMutation(DELETE_APPOINTMENT);

  const callDeleteAppointmentMutation = async () => {
    if (!selectedAppointment) return;
    try {
      await deleteAppointment({
        variables: {
          id: selectedAppointment?.id,
        },
      });
      closeAppointmentModal();
      setAppointmentChange(!isAppointmentChange);
      defaultNotification({ success: 'Delete appointment successfully!' });
    } catch (err) {
      defaultNotification({ failure: 'Something went wrong! Please try again.' });
    }
  };

  return (
    <>
      <Tabs
        className='h-full-ant-tab w-full'
        tabBarStyle={{ paddingLeft: 16, marginBottom: 0 }}
        defaultActiveKey={tab || '0'}
        // defaultActiveKey='1'
        onChange={(key) => {
          const queryString = getNewQueryString(location.search, { tab: key });
          history.push({
            pathname: location.pathname,
            search: queryString,
          });
        }}>
        {activeAppointmentTabs.map((t, index) => (
          <TabPane tab={t.title} key={index} className='overflow-auto'>
            <t.component
              editAppointmentClick={editAppointmentClick}
              deleteAppointmentClick={deleteAppointmentClick}
              isAppointmentChange={isAppointmentChange}
              transactionTypesData={transactionTypesData}
            />
          </TabPane>
        ))}
      </Tabs>
      <CreateAppointmentSignatory
        visible={appointmentModalVisible}
        closeAppointmentModal={handleCloseAppointmentModal}
        serviceTypesData={serviceTypesData}
        refetchAppointmentData={refetchAppointmentData}
        modalType={modalType}
        data={selectedAppointment!}
      />
      <SweetAlert
        show={modalType === ModalTypeEnum.DELETE_NOTARY_APPOINTMENT}
        error
        title='Delete Appointment'
        confirmBtnText='Delete'
        onConfirm={callDeleteAppointmentMutation}
        onCancel={handleCloseAppointmentModal}
        showCancel
        reverseButtons>
        {t('appModule.deleteRecordBody')}
      </SweetAlert>
    </>
  );
};

export default React.memo(ActiveAppointments);
