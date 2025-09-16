import { Avatar, Col, Row, Tooltip } from 'antd';
import AddressFormatComponent from 'components/common/AddressFormatComponent';
import IconComponent from 'components/common/IconComponent';
import LinkedDocument from 'components/common/LinkedDocument';
import InputFieldsGenerator from 'components/InputFieldsGenerator';
import type { DataFieldProps } from 'components/InputFieldsGenerator/types';
import MapDirection from 'components/MapDirection';
import { processingAppointmentStatuses } from 'constants/appointment';
import { FORMAT_DATE_TIME_US_FOR_DISPLAY } from 'constants/days';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import get from 'lodash/get';
import moment from 'moment';
import React, { useMemo } from 'react';
import { styled } from 'twin.macro';
import type { IAppointment } from 'types/appointments';
import type { GeneralFunction } from 'types/common';
import type { ITransactionType } from 'types/services';
import type { ISignatory } from 'types/transaction';
import type { IUser } from 'types/user';
import { RoleEnum } from 'types/user';
import { fastGetDefaultAvatarUrl, formatListNames, getFullName } from 'utils';
import { displayPrice, getAppointmentPrice, getNotaryPendingAssignmentPrice } from 'utils/appointment';

const StyledCol = styled(Col)`
  .ant-row.ant-row-space-between {
    width: 100%;
  }
`;

const AppointmentDetail: React.FC<{
  appointment?: IAppointment;
  transactionTypesData?: ITransactionType[];
  viewRatingClick?: GeneralFunction;
}> = ({ appointment, viewRatingClick }) => {
  const { role: userRole, ...user } = useCurrentLoggedInUser();
  const userAddress = {
    address1: user.address1 || '',
    city: user.city || '',
    state: user.state || '',
    zip: user.zip || '',
  };
  const assignedSignatories = appointment?.assignedSignatories;
  const duration = appointment?.duration || 0;
  const description = appointment?.description;
  const address = appointment?.address;
  const date = moment(appointment?.date || '').format(FORMAT_DATE_TIME_US_FOR_DISPLAY);
  const dateTime = date?.toString() || '';
  const isSignatory = userRole === RoleEnum.SIGNATORY;

  const isAppointmentCreatedBySignatory = !!appointment?.signatoryTransactionType;

  const renderAppointmentSignatories = () => (
    <div>
      {!assignedSignatories || assignedSignatories.length === 0 ? (
        <span>None</span>
      ) : (
        assignedSignatories.map((signatory: ISignatory) => {
          const phone = get(signatory, ['contacts', '0', 'number'], '');
          return (
            <div key={signatory.id} className='mb-2 flex flex-col flex-nowrap last-of-type:mb-0 sm:mb-1 sm:flex-row'>
              <div>{getFullName(signatory)}</div>
              <div className='mx-2 mt-1 flex sm:mt-0'>
                <IconComponent color='#038fde' className='mr-1' name='email' />
                <a href={`mailto:${signatory.email}`}>{signatory.email}</a>
              </div>
              <div className='mx-2 mt-1 flex sm:mx-0 sm:mt-0'>
                <IconComponent color='#038fde' className='mr-1' name='phone' />
                <a href={`tel:${phone}`}>{phone}</a>
              </div>
            </div>
          );
        })
      )}
    </div>
  );

  const renderAppointmentNotary = (notary: IUser) => {
    if (!notary) return <div>None</div>;
    const phone = get(notary, ['contacts', '0', 'number'], '');
    return (
      <div className='mb-2 flex flex-col flex-nowrap last-of-type:mb-0 sm:mb-1 sm:flex-row'>
        <div>{getFullName(notary)}</div>
        <div className='mx-2 mt-1 flex sm:mt-0'>
          <IconComponent color='#038fde' className='mr-1' name='email' />
          <a href={`mailto:${notary.email}`}>{notary.email}</a>
        </div>
        <div className='mx-2 mt-1 flex sm:mx-0 sm:mt-0'>
          <IconComponent color='#038fde' className='mr-1' name='phone' />
          <a href={`tel:${phone}`}>{phone}</a>
        </div>
      </div>
    );
  };

  const notary = appointment?.notary;
  const assigners = appointment?.transaction?.assigners;
  const appointmentField: DataFieldProps[] = useMemo(() => {
    const appointmentFiles = appointment?.files;
    const linkedDocumentFields =
      (userRole === RoleEnum.NOTARY && !notary) || isAppointmentCreatedBySignatory
        ? []
        : [
            {
              label: 'Linked Documents',
              value: (
                <div>
                  {(appointmentFiles?.length || 0) > 0
                    ? appointmentFiles?.map((file) => (
                        <LinkedDocument
                          id={file.id}
                          name={file.name}
                          description={file.details.description}
                          key={file.id}
                        />
                      ))
                    : 'No linked documents.'}
                </div>
              ),
            },
          ];

    const clientAssigner = isAppointmentCreatedBySignatory
      ? [
          {
            label: 'Notary',
            value: (
              <>
                {notary ? (
                  <div className='flex flex-col gap-y-2 hover:cursor-pointer'>{renderAppointmentNotary(notary)}</div>
                ) : (
                  <div>None</div>
                )}
              </>
            ),
          },
        ]
      : [
          {
            label: 'Assigners',
            value: (
              <>
                {assigners && assigners.length > 0 ? (
                  <div
                    className='flex flex-col gap-y-2 hover:cursor-pointer'
                    onClick={() => {
                      viewRatingClick?.();
                    }}>
                    <Avatar.Group maxCount={3}>
                      <Tooltip
                        title={formatListNames(assigners?.map((assigner) => getFullName(assigner)))}
                        placement='top'>
                        {assigners?.map((assigner) => (
                          <Avatar key={assigner.id} src={fastGetDefaultAvatarUrl(assigner)} />
                        ))}
                      </Tooltip>
                    </Avatar.Group>
                  </div>
                ) : (
                  <div>None</div>
                )}
              </>
            ),
          },
        ];

    const isProcessingAppointment = appointment?.status && processingAppointmentStatuses.includes(appointment.status);
    const price =
      appointment &&
      (isProcessingAppointment ? getNotaryPendingAssignmentPrice(appointment) : getAppointmentPrice(appointment));
    return [
      {
        label: isSignatory ? 'Notarizeme Charge' : 'Notarizeme Surcharge:',
        value: isSignatory
          ? displayPrice(price?.systemFee)
          : `${price?.notaryFeePercentage}% (${displayPrice(price?.appChargedFromNotary)})`,
        sideFields: [
          {
            label: 'Client Pay To Notary:',
            value: displayPrice(price?.notaryPrice),
            size: 15,
          },
        ],
      },
      {
        label: isSignatory ? 'Payout' : 'Total Earnings',
        value: isSignatory ? displayPrice(price?.clientTotalFee) : displayPrice(price?.notaryIncome),
        sideFields: [
          {
            label: 'Description',
            value: description,
            size: 15,
          },
        ],
      },
      {
        label: 'Duration',
        value: `${duration / 3600}h`,
        sideFields: [
          {
            label: 'Date & Time',
            value: dateTime.replace(' ', ' at '),
            size: 15,
          },
        ],
      },
      {
        label: 'Address',
        value: <AddressFormatComponent addressDetail={address} separateLines />,
      },
      ...linkedDocumentFields,
      { label: 'Signatories', value: renderAppointmentSignatories() },
      ...clientAssigner,
    ];
  }, [appointment]);

  if (!appointment) return null;
  return (
    <Row className='gx-w-100 gx-m-0'>
      <StyledCol flex={1} className='gx-p-0'>
        <InputFieldsGenerator dataFields={appointmentField} />
      </StyledCol>
      <Col span={24} style={{ maxWidth: '100%', height: 300, background: '#e8e8e8' }} className='gx-p-0'>
        <MapDirection hideDirectionBox from={userAddress} to={address} style={{ width: '100%', height: 300 }} />
      </Col>
    </Row>
  );
};

export default AppointmentDetail;
