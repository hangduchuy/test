import { Avatar, Col, Row } from 'antd';
import AddressFormatComponent from 'components/common/AddressFormatComponent';
import HeaderWithLine from 'components/HeaderWithLine';
import InputFieldsGenerator from 'components/InputFieldsGenerator';
import type { DataFieldProps } from 'components/InputFieldsGenerator/types';
import { TextOnlyStyled } from 'components/styled';
import { DEFAULT_FORMAT_DATE_US, formatDateTimeForDisplay } from 'constants/days';
import moment from 'moment';
import React from 'react';
import { AppointmentStatus, AssignmentStatus } from 'services/graphql/_generated_/hooks-types';
import { fastGetDefaultAvatarUrl, getFullName } from 'utils';

import type { INestedAppointments } from './types';

const AppointmentCard: React.FC<{
  appointment: INestedAppointments;
  index?: number;
}> = ({ appointment, index }) => {
  const signedAddressObject = appointment.address;
  const { notary } = appointment;
  const signatories = appointment.assignedSignatories?.map((signatory) => getFullName(signatory));
  const transactionDuration = appointment.duration;
  const appointmentSignedTimeStart = appointment.date ? moment(appointment.date) : undefined;
  const appointmentSignedTimeEnd =
    appointmentSignedTimeStart && appointmentSignedTimeStart.clone().add(transactionDuration, 's');
  const isAppointmentRequested =
    appointment.assignments &&
    appointment.assignments.some((assignment) => assignment.status === AssignmentStatus.PENDING);
  const notaryFullName = getFullName(notary);

  const appointmentDataField: DataFieldProps[] = [
    {
      label: 'Signatories',
      value: signatories,
      sideFields: [
        {
          label: 'Type',
          value: appointment.type,
          size: 8,
        },
        {
          label: 'Notary',
          value: (
            <Row className='gx-m-0'>
              {notary ? (
                <Row align='middle'>
                  <Col flex='32'>
                    <Avatar src={fastGetDefaultAvatarUrl(notary)} />
                  </Col>
                  <Col>
                    <TextOnlyStyled className='gx-m-0 gx-pl-1' $color='#2A3037'>
                      {notaryFullName}
                    </TextOnlyStyled>
                  </Col>
                </Row>
              ) : (
                <Col className='gx-pl-0 gx-mr-2'>
                  {isAppointmentRequested ? (
                    <TextOnlyStyled $color='#038fde'>Waiting for Notary approval</TextOnlyStyled>
                  ) : (
                    <TextOnlyStyled $color='#F7CB73'>Awaiting Notary Assignment</TextOnlyStyled>
                  )}
                </Col>
              )}
            </Row>
          ),
          size: 8,
        },
      ],
    },
    {
      label: 'Address',
      value: <AddressFormatComponent addressDetail={signedAddressObject} separateLines />,
      sideFields: [
        {
          label: 'Start Time',
          value: appointmentSignedTimeStart
            ? appointmentSignedTimeStart.format(formatDateTimeForDisplay('-', DEFAULT_FORMAT_DATE_US))
            : 'None',
          size: 8,
        },
        {
          label: 'End Time',
          value: appointmentSignedTimeEnd
            ? appointmentSignedTimeEnd.format(formatDateTimeForDisplay('-', DEFAULT_FORMAT_DATE_US))
            : 'None',
          size: 8,
        },
      ],
    },
  ];

  let appointmentStatusColorClassName = '';
  switch (appointment.status) {
    case AppointmentStatus.OPEN:
      appointmentStatusColorClassName = 'text-title-subtext';
      break;
    case AppointmentStatus.APPROVED:
      appointmentStatusColorClassName = 'text-active-color';
      break;
    case AppointmentStatus.REQUESTED:
      appointmentStatusColorClassName = 'text-secondary-color';
      break;
    case AppointmentStatus.COMPLETED:
      appointmentStatusColorClassName = 'text-primary-color';
      break;
    case AppointmentStatus.CANCELLED:
      appointmentStatusColorClassName = 'text-gray-500';
      break;
    default:
  }
  return (
    <div className='py-6 pl-10 pr-6'>
      <HeaderWithLine
        style={{
          marginBottom: 30,
        }}>
        <div className='text-lg font-semibold'>Appointment {index && String(index).padStart(2, '0')}</div>
        <span className={`ml-3 font-medium italic ${appointmentStatusColorClassName}`}>{appointment.status}</span>
      </HeaderWithLine>
      <div className='gx-px-2'>
        <InputFieldsGenerator dataFields={appointmentDataField} />
      </div>
    </div>
  );
};

export default React.memo(AppointmentCard);
