import classnames from 'classnames';
import { useCommonActionButtonsForAppointments } from 'components/AppointmentCommon/useCommonActionButtonsForAppointments';
import MapDirection from 'components/MapDirection';
import { FORMAT_DATE_FOR_DISPLAY, FORMAT_TIME } from 'constants/days';
import deviceSizes from 'constants/deviceSizes';
import useWindowSize from 'hooks/useWindowSize';
import moment from 'moment';
import React, { useMemo } from 'react';
import type { IAppointment } from 'types/appointments';
import type { GeneralFunction } from 'types/common';
import type { ITransactionType } from 'types/services';
import { appointmentTypeOptionsArray } from 'types/transaction';
import { formatAddress, getFullName } from 'utils';

import PaymentText from './PaymentText';
import { AddSignatoryContainerStyled, AvatarContainerStyled, DataCardStyled } from './styled';

const AppointmentCard: React.FC<{
  appointment: IAppointment;
  refetch?: GeneralFunction;
  onCardClick?: GeneralFunction;
  // showNotaryModal: GeneralFunction;
  transactionTypesData?: ITransactionType[];
}> = ({ appointment, refetch, onCardClick, transactionTypesData }) => {
  const { isMobile } = useWindowSize(deviceSizes.numbers.md);
  const avatarClassName = classnames({
    // 'gx-pb-3': isMobileView,
  });
  // const [markCompleteAlertVisible, setMarkCompleteAlertVisible] = useState(false);

  const { Modal, AppointmentActionButtons } = useCommonActionButtonsForAppointments({
    appointment,
    refetch,
    transactionTypesData,
  });

  const appointmentOwner = appointment.transaction?.createdBy;
  const creatorFullName = getFullName(appointmentOwner);
  const appointmentTime = moment(appointment.date);
  const signatories = appointment.transaction?.assignedAppointmentSignatories;
  const isSignatoryAppointment = !!appointment.signatoryTransactionType && !appointment.transaction;
  let signatoryCount = 0;
  const signatoryDisplayText = useMemo(
    () =>
      appointment.assignedSignatories?.reduce((displayText: string, signatory) => {
        let sigName: string;
        if (isSignatoryAppointment) {
          sigName = getFullName(signatory);
        } else {
          const matchedSignatory = signatories?.find(
            (transactionSignatory) => transactionSignatory.id === signatory.id,
          );
          if (!matchedSignatory) {
            return displayText;
          }
          sigName = getFullName(matchedSignatory);
        }
        // increasing number of signatories
        signatoryCount += 1;
        // if number of signatories are greater than or equal to 3
        if (signatoryCount >= 3) {
          return `${displayText} and ${signatoryCount - 2} more`;
        }
        return displayText ? `${displayText}, ${sigName}` : `${sigName}`;
      }, ''),
    [appointment.assignedSignatories, signatories],
  );

  return (
    <>
      {Modal}
      <DataCardStyled
        key={appointment.id}
        mobileWidth='100%'
        mobileHeight='auto'
        height='300px'
        responsive
        mobileThreshold={deviceSizes.numbers.md}
        $isMobileView={isMobile}
        onClick={() => {
          onCardClick?.(appointment);
        }}
        avatar={
          <AvatarContainerStyled className={avatarClassName}>
            {/* <Avatar
            style={{ width: 80, height: 80 }}
            src={appointmentOwner?.avatar?.thumbnailPipeFrom || getDefaultAvatarUrl(creatorFullName)}
          /> */}
            <MapDirection
              style={{ width: !isMobile ? '150px' : '100%', height: !isMobile ? '100%' : '240px' }}
              location={appointment.address}
            />
          </AvatarContainerStyled>
        }
        main={
          <div>
            <span
              style={{
                display: 'inline-block',
                borderRight: '1px solid black',
                paddingRight: 10,
                marginRight: 10,
                lineHeight: 0.85,
              }}>
              {appointmentTime.format(FORMAT_DATE_FOR_DISPLAY)}
            </span>
            <span>
              {appointmentTime.format(FORMAT_TIME)} -&nbsp;
              {appointmentTime.add(appointment.duration || 0, 's').format(FORMAT_TIME)}
            </span>
          </div>
        }
        sub={
          <div>
            <div className='gx-my-1 line-clamp-1'>Company: {appointmentOwner?.company?.name || 'unknown'}</div>
            <div className='gx-my-1 line-clamp-1'>Client: {creatorFullName || 'unknown'}</div>
            <div className='gx-my-1 line-clamp-1'>
              Transaction Ref: {appointment.transaction?.reference || 'unknown'}
            </div>
          </div>
        }
        extra={[
          <div key='appointment-type'>
            Type: {appointmentTypeOptionsArray.find((app) => app.value === appointment.type)?.label}
          </div>,
          <div key='address'>Address: {formatAddress(appointment.address)}</div>,
          <div key='signatory'>Signatories: {signatoryDisplayText || 'None'}</div>,
          <PaymentText key='appointment' appointment={appointment} />,
        ]}
        rightSide={
          <AddSignatoryContainerStyled align='middle' justify={isMobile ? 'center' : 'end'}>
            <AppointmentActionButtons />
          </AddSignatoryContainerStyled>
        }
      />
    </>
  );
};

export default React.memo(AppointmentCard);
