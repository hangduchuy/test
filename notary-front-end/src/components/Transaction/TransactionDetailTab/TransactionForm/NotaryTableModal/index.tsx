import DefaultModal from 'components/common/DefaultModal';
import React from 'react';
import type { IAppointmentState } from 'types/appointments';
import type { GeneralFunction } from 'types/common';

import NotaryTable from './NotaryTable';
import { useGetNotaryModalAppointmentQuery } from 'services/graphql/_generated_/hooks-types';

const NotaryTableModal: React.FC<{
  selectedAppointment?: IAppointmentState;
  closeModal: GeneralFunction;
  visible?: boolean;
}> = ({ selectedAppointment, closeModal, visible }) => {
  const { data, refetch } = useGetNotaryModalAppointmentQuery({
    variables: {
      appointmentId: selectedAppointment?.id,
    },
  });

  return (
    <DefaultModal
      props={{
        width: 1100,
        style: { maxWidth: '100%', padding: 0 },
        bodyStyle: { padding: '16px 24px' },
        title: 'Add Notary',
        visible,
        destroyOnClose: true,
        onCancel: closeModal,
        maskClosable: false,
      }}>
      <NotaryTable
        selectedAppointment={data?.findOneAppointmentEntity as IAppointmentState}
        callbacks={{
          callbackOnSuccess: refetch,
        }}
      />
    </DefaultModal>
  );
};

export default React.memo(NotaryTableModal);
