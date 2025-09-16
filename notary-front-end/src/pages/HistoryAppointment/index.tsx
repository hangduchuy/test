/* eslint-disable no-nested-ternary */
import BaseStructure from 'components/BaseStructure';
import SignatoryCreateAppointmentButton from 'components/CreateAppointmentSignatory/SignatoryCreateAppointmentButton';
import ROUTES from 'constants/route';
import { useQueryGetSpecificTransactionTypeByUser } from 'hooks/apollo/queries/Appointments/useGetSpecificTransactionTypeByUser';
import { useQueryGetServiceTypeByUser } from 'hooks/apollo/queries/ServiceTypes/useGetServiceTypeByUser';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import { useRoutesDisplayValues } from 'hooks/useRoutesDisplayValues';
import ActiveAppointments from 'pages/ActiveAppointments';
import React from 'react';
import { useHistory } from 'react-router';
import type { ModalType } from 'types/transaction';
import { ModalTypeEnum } from 'types/transaction';
import { RoleEnum } from 'types/user';

import HistoryAppointmentList from './HistoryAppointmentList';

const NotaryAppointments: React.FC = () => {
  const userId = useCurrentLoggedInUser().id;
  const history = useHistory();
  const { location } = history;
  const path = location.pathname;
  const isHistoryAppointments = path.includes(ROUTES.HISTORY_APPOINTMENTS);
  const routeDisplayValuesAll = useRoutesDisplayValues();
  const routeDisplayValue = isHistoryAppointments
    ? routeDisplayValuesAll[ROUTES.HISTORY_APPOINTMENTS]
    : routeDisplayValuesAll[ROUTES.ACTIVE_APPOINTMENTS];
  const { data: transactionTypes } = useQueryGetSpecificTransactionTypeByUser({
    variables: {
      user: userId,
    },
  });

  const transactionTypesData = transactionTypes?.findTransactionTypeEntity?.data;

  const { data } = useQueryGetServiceTypeByUser({
    variables: { companyId: null },
  });
  const serviceTypesData = data?.findServiceTypeByClientCompany.data;

  const [appointmentModalVisible, setAppointmentModalVisible] = React.useState(false);
  const [modalType, setModalType] = React.useState<ModalType | undefined>();
  const showModalOnClick = React.useCallback((typeModal: string) => {
    switch (typeModal) {
      case ModalTypeEnum.ADD_NOTARY_APPOINTMENT:
        setModalType(ModalTypeEnum.ADD_NOTARY_APPOINTMENT);
        setAppointmentModalVisible(true);
        break;
      case ModalTypeEnum.EDIT_NOTARY_APPOINTMENT:
        setModalType(ModalTypeEnum.EDIT_NOTARY_APPOINTMENT);
        setAppointmentModalVisible(true);
        break;
      case ModalTypeEnum.DELETE_NOTARY_APPOINTMENT:
        setModalType(ModalTypeEnum.DELETE_NOTARY_APPOINTMENT);
        break;
      default:
        break;
    }
  }, []);

  const closeAppointmentModal = () => {
    setAppointmentModalVisible(false);
    setModalType(undefined);
  };

  return (
    <BaseStructure
      mobileThreshold={575}
      headerButton={
        useCurrentLoggedInUser().role !== RoleEnum.SIGNATORY || isHistoryAppointments ? undefined : (
          <SignatoryCreateAppointmentButton
            onAddAppointmentButtonClick={() => showModalOnClick(ModalTypeEnum.ADD_NOTARY_APPOINTMENT)}
          />
        )
      }
      header={routeDisplayValue.text}
      headerIconName={routeDisplayValue.iconClass}>
      {isHistoryAppointments ? (
        <HistoryAppointmentList transactionTypesData={transactionTypesData} />
      ) : (
        <ActiveAppointments
          appointmentModalVisible={appointmentModalVisible}
          transactionTypesData={transactionTypesData}
          serviceTypesData={serviceTypesData}
          closeAppointmentModal={closeAppointmentModal}
          showModalOnClick={showModalOnClick}
          modalType={modalType}
        />
      )}
    </BaseStructure>
  );
};

export default NotaryAppointments;
