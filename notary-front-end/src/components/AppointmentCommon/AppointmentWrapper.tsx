import { Tabs } from 'antd';
import ReturnedDocument from 'components/ReturnedDocument';
import React from 'react';
import type { IAppointment } from 'types/appointments';
import type { GeneralFunction } from 'types/common';
import type { ITransactionType } from 'types/services';

import AppointmentDetail from './AppointmentDetail';

const AppointmentWrapper: React.FC<{
  appointment?: IAppointment;
  transactionTypesData?: ITransactionType[];
  viewRatingClick?: GeneralFunction;
}> = ({ appointment, transactionTypesData, viewRatingClick }) => (
  <Tabs defaultActiveKey='details' style={{ marginTop: '-1rem' }}>
    <Tabs.TabPane tab='Details' key='details'>
      <AppointmentDetail
        appointment={appointment}
        transactionTypesData={transactionTypesData}
        viewRatingClick={viewRatingClick}
      />
    </Tabs.TabPane>
    <Tabs.TabPane tab='Returned documents' key='returned-documents'>
      {appointment && (
        <div className='mx-4'>
          <ReturnedDocument appointment={appointment} isMobileStyle />
        </div>
      )}
    </Tabs.TabPane>
  </Tabs>
);
export default AppointmentWrapper;
