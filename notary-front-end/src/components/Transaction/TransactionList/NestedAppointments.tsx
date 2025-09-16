import { Empty } from 'antd';
import CircularProgress from 'components/CircularProgress';
import { EmptyDataContainerStyled } from 'components/common/EmptyData';
import React from 'react';
import { useGetTransactionTableAppointmentsQuery } from 'services/graphql/_generated_/hooks-types';

import AppointmentCard from './AppointmentCard';

const NestedAppointments: React.FC<{ transactionId: string }> = ({ transactionId }) => {
  const { data, loading: isLoading } = useGetTransactionTableAppointmentsQuery({
    variables: {
      transactionId,
    },
  });
  const appointments = data?.findAppointmentEntity.data;

  if (isLoading) {
    return <CircularProgress />;
  }

  return (
    <div>
      {appointments && appointments.length > 0 ? (
        appointments.map((appointment, index) => (
          <AppointmentCard key={appointment.id} appointment={appointment} index={index} />
        ))
      ) : (
        <EmptyDataContainerStyled style={{ background: 'transparent' }}>
          <Empty description='No Appointments Created for This Transaction' image={Empty.PRESENTED_IMAGE_SIMPLE} />
        </EmptyDataContainerStyled>
      )}
    </div>
  );
};

export default React.memo(NestedAppointments);
