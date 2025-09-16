/* eslint-disable no-nested-ternary */
import { Col, Collapse, Row, Tooltip } from 'antd';
import AppointmentStatusComponent from 'components/AppointmentCommon/AppointmentStatus';
import ButtonWithSpinner from 'components/common/ButtonWithSpinner';
import LinkedDocument from 'components/common/LinkedDocument';
import InputFieldsGenerator from 'components/InputFieldsGenerator';
import type { DataFieldProps } from 'components/InputFieldsGenerator/types';
import MapDirection from 'components/MapDirection';
import { CollapseStyled, IconStyled, InputsContainerStyled, TextOnlyButtonStyled } from 'components/Transaction/styled';
import { FORMAT_DATE_TIME_FOR_DISPLAY } from 'constants/days';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import useRoleCheck from 'hooks/useRoleCheck';
import isEmpty from 'lodash/isEmpty';
import moment from 'moment';
import React from 'react';
import { Link } from 'react-router-dom';
import ApiEndpoint from 'services/api/apiEndpoint';
import { AppointmentStatus } from 'services/graphql/_generated_/hooks-types';
import type { IAppointment, IAppointmentState } from 'types/appointments';
import { DocumentStatus } from 'types/appointments';
import type { ISignatory, ISignatoryInputProps } from 'types/transaction';
// import { appointmentTypeOptionsArray } from 'types/transaction';
import type { IUser } from 'types/user';
import { RoleEnum } from 'types/user';
import { formatCurrency, getNewQueryString } from 'utils';
import { getAppointmentPrice } from 'utils/appointment';

import NotaryFieldValue from './NotaryFieldValue';

const { Panel } = Collapse;

const AppointmentList: React.FC<{
  data?: Record<string, IAppointmentState>;
  signatoriesData?: Record<string, ISignatoryInputProps>;
  assigners?: IUser[];
  onEditClick?: (appointmentData: IAppointment, id: string) => void;
  onDeleteClick?: (appointmentData: IAppointment, id: string) => void;
  onAddNotaryClick?: (appointmentData: IAppointment) => void;
  onVoteClick?: (appointmentData: IAppointment) => void;
  onViewNotaryInformationClick?: (appointmentData: IAppointment) => void;
}> = ({ data, assigners, onEditClick, onDeleteClick, onAddNotaryClick, onVoteClick, onViewNotaryInformationClick }) => {
  const { isAdmin, isClient, role } = useRoleCheck();
  const currentUserData = useCurrentLoggedInUser();

  const generateAppointments = ([id, schedData]: any[], index: number) => {
    const appointmentData: IAppointment = schedData;
    // const type = appointmentTypeOptionsArray.find((sc) => sc.value === appointmentData?.type)?.label || '';
    const assignedAppointmentSig = appointmentData?.assignedSignatories || [];
    // const { description } = appointmentData;
    // const autoGenShippingLabel = appointmentData.autoGenShippingLabel ? 'Yes' : 'No';
    // const shippingOptionServiceType = appointmentData.shippingOptions?.serviceType;
    const duration = appointmentData?.duration || 0;
    const address = appointmentData?.address || {};
    const date = moment(appointmentData?.date || '').format(FORMAT_DATE_TIME_FOR_DISPLAY);
    const selectedSignatories = assignedAppointmentSig.map(
      (sigId: ISignatory) => `${sigId?.firstName} ${sigId?.lastName}`,
    );

    const files = appointmentData?.files || [];

    const { notary, ratings } = appointmentData;
    const isAppointmentEditable =
      appointmentData.status === AppointmentStatus.OPEN || appointmentData.status === AppointmentStatus.REQUESTED;

    const isAppointmentRequested = appointmentData.status === AppointmentStatus.REQUESTED;
    const isAppointmentCompleted = appointmentData.status === AppointmentStatus.COMPLETED;
    // const isAppointmentOpen = appointmentData.status === AppointmentStatus.OPEN;
    const isAssigner = assigners?.some((assigner) => assigner.id === currentUserData.id);
    const isNewVote = !ratings?.some((rating) => rating?.raterUser.id === currentUserData.id);
    const isValidToVote = isNewVote && isClient && isAppointmentCompleted && isAssigner;

    const notaryFieldValue = (
      <NotaryFieldValue
        appointmentData={appointmentData}
        notary={notary}
        isAppointmentRequested={isAppointmentRequested}
        isAppointmentCompleted={isAppointmentCompleted}
        isValidToVote={isValidToVote}
        onAddNotaryClick={onAddNotaryClick}
        onVoteClick={onVoteClick}
        onViewNotaryInformationClick={onViewNotaryInformationClick}
      />
    );

    const documentsDataField: DataFieldProps[] = isAdmin
      ? []
      : [
          {
            label: 'Appointment Documents',
            value: (
              <div>
                {(files?.length || 0) > 0
                  ? files.map((file) => (
                      <LinkedDocument
                        key={file.id}
                        id={file.id}
                        name={file.name}
                        size={file.size}
                        disableDownload={true}
                      />
                    ))
                  : 'No linked documents'}
              </div>
            ),
          },
          {
            label: (
              <div className='flex items-center gap-2'>
                <span>Return Shipping Label</span>
                {appointmentData?.labelFiles &&
                  appointmentData.labelFiles.length > 0 &&
                  appointmentData.labelFiles.map((file) => <LinkedDocument key={file.id} id={file.id} />)}
              </div>
            ),
            value: (
              <span>
                {appointmentData?.isShippingLabelAutogenerated
                  ? 'Autogenerated Label'
                  : !appointmentData?.labelFiles?.length && 'No Shipping Label'}
              </span>
            ),
          },
        ];

    const appointmentDataField: DataFieldProps[] = [
      {
        label: 'Signatories',
        value: selectedSignatories,
        sideFields: [
          {
            label: 'Notary',
            value: notaryFieldValue,
            size: 11,
          },
        ],
      },
      // {
      //   label: 'Description',
      //   value: description,
      // },
      // autoGenShippingLabel === 'Yes'
      //   ? {
      //       label: 'Shipping Service Type',
      //       value: shippingOptionServiceType,
      //       sideFields:
      //         autoGenShippingLabel === 'Yes'
      //           ? [{ label: 'Autogenerate Return Shipping Label', value: autoGenShippingLabel, size: 11 }]
      //           : undefined,
      //     }
      //   : {
      //       label: 'Autogenerate Return Shipping Label',
      //       value: autoGenShippingLabel,
      //     },
      {
        label: 'Estimated Appointment Duration',
        value: `${duration / 3600}h`,
        sideFields: [
          {
            label: 'Date & Time',
            value: date,
            size: 11,
          },
        ],
      },
      ...documentsDataField,
    ];

    let costFields: DataFieldProps[] = [];
    const appointmentPrice = getAppointmentPrice(appointmentData);

    const clientFee = appointmentPrice.systemFee ? formatCurrency(appointmentPrice.systemFee) : 'Not available';
    const notaryPay = appointmentPrice.originNotaryPrice
      ? formatCurrency(appointmentPrice.originNotaryPrice)
      : 'Not available';

    switch (role) {
      case RoleEnum.ADMIN:
        costFields = [
          {
            label: 'Client Fee',
            value: clientFee,
            sideFields: [
              {
                label: 'Notary Payment',
                value: notaryPay,
                size: 11,
              },
            ],
          },
        ];
        break;
      case RoleEnum.CLIENT:
        costFields = [
          {
            label: 'Client Fee',
            value: clientFee,
          },
        ];
        break;
      case RoleEnum.NOTARY:
        costFields = [
          {
            label: 'Notary Payment',
            value: notaryPay,
          },
        ];
        break;
      default:
        break;
    }
    appointmentDataField.splice(1, 0, ...costFields);

    const shipmentTrackingNumber = appointmentData.labelFiles?.[0]?.details?.trackingNumber;
    const shipmentTrackLink = shipmentTrackingNumber
      ? getNewQueryString(ApiEndpoint.fedExTracking, { tracknumbers: shipmentTrackingNumber })
      : '';

    const isEdit = Boolean(onEditClick && appointmentData.status !== AppointmentStatus.APPROVED && isClient);
    const isDelete = Boolean(onDeleteClick && appointmentData.status !== AppointmentStatus.APPROVED && isClient);
    let appointmentStatusText: unknown;
    if (isClient) {
      switch (appointmentData.documentStatus) {
        case DocumentStatus.SCANNED:
          appointmentStatusText = '(Documents Scanned)';
          break;
        case DocumentStatus.MAILED:
          appointmentStatusText = shipmentTrackLink ? (
            <Tooltip title='To shipment tracking page' placement='top'>
              <a rel='noreferrer' href={shipmentTrackLink} target='_blank'>
                (Documents Mailed)
              </a>
            </Tooltip>
          ) : (
            '(Documents Mailed)'
          );
          break;
        default:
          break;
      }
    }

    return (
      <Panel
        forceRender
        key={id}
        header={
          <div
            id={`${index}`}
            className={`gx-font-weight-medium appointment-panel-header-${index} gx-d-flex gx-align-items-center`}>
            <span>
              Appointment {appointmentData.description} - {date} {appointmentStatusText}
              {/* {type ? `- ${type}` : ''} */}
            </span>
            <span className='mx-2 flex'>
              <span className='text-label-color pr-2'>Status:</span>
              <AppointmentStatusComponent
                status={appointmentData.status}
                autoAssignStatus={appointmentData.autoAssignStatus}
              />
            </span>
            {!isAppointmentCompleted && (
              <span className='gx-pl-2 searchNotariesBtn'>
                <TextOnlyButtonStyled
                  className='search-notaries-btn'
                  onClick={(e) => {
                    e.stopPropagation();
                  }}>
                  <Link to={`appointment/${appointmentData.id}`}>Search Notaries</Link>
                </TextOnlyButtonStyled>
              </span>
            )}

            {isAppointmentEditable && (isEdit || isDelete) && (
              <Col flex='auto' className='gx-text-right'>
                {isEdit && (
                  <ButtonWithSpinner
                    className='gx-mx-0 edit-appointment'
                    bgColor='transparent'
                    bgColorOnHover='transparent'
                    buttonType='default'
                    color='grey'
                    border='none'
                    width='auto'
                    colorOnHover='#038fde'
                    onClick={(e: any) => {
                      e.stopPropagation();
                      onEditClick?.(appointmentData, id);
                    }}>
                    <IconStyled className='icon icon-edit' />
                  </ButtonWithSpinner>
                )}
                {isDelete && (
                  <ButtonWithSpinner
                    bgColor='transparent'
                    bgColorOnHover='transparent'
                    buttonType='default'
                    border='none'
                    width='auto'
                    color='grey'
                    colorOnHover='red'
                    className='delete-appointment'
                    onClick={(e: any) => {
                      e.stopPropagation();
                      onDeleteClick?.(appointmentData, id);
                    }}>
                    <IconStyled className='icon icon-trash' />
                  </ButtonWithSpinner>
                )}
              </Col>
            )}
          </div>
        }>
        <Row className='gx-m-0 gx-w-100'>
          <InputsContainerStyled className='fields-container appointment-detail-container'>
            <InputFieldsGenerator dataFields={appointmentDataField} />
          </InputsContainerStyled>
          <Col style={{ padding: '0 16px', maxWidth: '100%', maxHeight: '500px' }} flex='auto'>
            <Row style={{ height: '100%', minHeight: 300 }}>
              <Col span='24' className='gx-p-0'>
                <MapDirection
                  hideDirectionBox
                  location={address}
                  style={{ width: '100%', height: '100%', marginTop: 10, minHeight: 400 }}
                />
              </Col>
            </Row>
          </Col>
        </Row>
      </Panel>
    );
  };

  return (
    <>{data && !isEmpty(data) && <CollapseStyled>{Object.entries(data).map(generateAppointments)}</CollapseStyled>}</>
  );
};

export default React.memo(AppointmentList);
