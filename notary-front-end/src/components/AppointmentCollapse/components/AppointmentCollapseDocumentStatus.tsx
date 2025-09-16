import { Tooltip } from 'antd';
import React from 'react';
import ApiEndpoint from 'services/api/apiEndpoint';
import type { IAppointment } from 'types/appointments';
import { DocumentStatus } from 'types/appointments';
import { getNewQueryString } from 'utils';

const AppointmentCollapseDocumentStatus: React.FC<{
  appointment?: IAppointment;
}> = ({ appointment }) => {
  switch (appointment?.documentStatus) {
    case DocumentStatus.ACCEPTED:
      return <span className='text-primary-color'>Documents Accepted</span>;
    case DocumentStatus.REJECTED:
      return <span className='text-red-500'>Documents Rejected</span>;
    case DocumentStatus.SCANNED:
      return <span className='text-secondary-color'>Documents Scanned</span>;
    case DocumentStatus.MAILED: {
      const shipmentTrackingNumber = appointment?.labelFiles?.[0]?.details?.trackingNumber;
      const shipmentTrackLink = shipmentTrackingNumber
        ? getNewQueryString(ApiEndpoint.fedExTracking, { tracknumbers: shipmentTrackingNumber })
        : '';
      return shipmentTrackLink ? (
        <Tooltip title='To shipment tracking page' placement='top'>
          <a rel='noreferrer' href={shipmentTrackLink} target='_blank' className='text-active-color'>
            Documents Mailed
          </a>
        </Tooltip>
      ) : (
        <span className='text-active-color'>Documents Mailed</span>
      );
    }
    default:
      return null;
  }
};

export default React.memo(AppointmentCollapseDocumentStatus);
