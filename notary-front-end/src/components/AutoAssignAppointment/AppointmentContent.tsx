import { EditOutlined } from '@ant-design/icons';
import { useMutation } from '@apollo/client';
import { Button, Col, Divider, Popover, Row } from 'antd';
import NotaryPriceChangeInput from 'components/AppointmentCommon/NotaryPriceChangeInput';
import AutoAssignButton from 'components/AutoAssignButton';
import DefaultModal from 'components/common/DefaultModal';
import InputFieldsGenerator from 'components/InputFieldsGenerator';
import type { DataFieldProps } from 'components/InputFieldsGenerator/types';
import { GeneralIcon } from 'components/ProfileContent/styled';
import NotaryTable from 'components/Transaction/TransactionDetailTab/TransactionForm/NotaryTableModal/NotaryTable';
import { FORMAT_DATE_TIME_FOR_DISPLAY } from 'constants/days';
import deviceSizes from 'constants/deviceSizes';
import { ERRORS } from 'constants/notify';
import ROUTES from 'constants/route';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import useWindowSize from 'hooks/useWindowSize';
import moment from 'moment';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AppointmentStatus } from 'services/graphql/_generated_/hooks-types';
import { UPDATE_APPOINTMENT } from 'services/graphql/mutations/appointments';
import type { IAppointment } from 'types/appointments';
import { AutoAssignStatus } from 'types/appointments';
import type { GeneralFunction } from 'types/common';
import { RoleEnum } from 'types/user';
import { defaultNotification, formatCurrency, getLink } from 'utils';
import { getAppointmentPrice } from 'utils/appointment';

const AppointmentContent: React.FC<{
  appointment: IAppointment;
  displayMenuInMobile?: boolean;
  toggleMenu?: GeneralFunction;
  startPolling?: GeneralFunction;
  stopPolling?: GeneralFunction;
  refetchAppointment?: GeneralFunction;
}> = ({ appointment, displayMenuInMobile, toggleMenu, startPolling, stopPolling, refetchAppointment }) => {
  const [isChangeNotaryPrice, setIsChangeNotaryPrice] = useState<boolean>(false);
  const [feeModalVisible, setFeeModalVisible] = useState<boolean>(false);

  const [updateAppointmentPrice] = useMutation(UPDATE_APPOINTMENT);
  const { isMobile } = useWindowSize(deviceSizes.numbers.sm);
  const { role } = useCurrentLoggedInUser();
  const isClient = role === RoleEnum.CLIENT;

  const appointmentPrice = getAppointmentPrice(appointment);
  const isNotValidToNegotiateStatus = [AppointmentStatus.APPROVED, AppointmentStatus.COMPLETED];
  const isProcessingAppointment = appointment?.status && isNotValidToNegotiateStatus.includes(appointment.status);
  const hasNegotiationPrice =
    appointmentPrice.notaryPrice > 0 &&
    appointmentPrice.notaryPrice !== appointmentPrice.originNotaryPrice &&
    isProcessingAppointment;

  const isValidToAutoAssign = appointment?.status && appointment.status !== AppointmentStatus.COMPLETED;

  const feeFieldsForSmallScreen = (app: IAppointment) => {
    const price = getAppointmentPrice(app);
    const field: DataFieldProps[] = [
      {
        label: 'Notary Offer',
        value: formatCurrency(price.notaryPrice),
      },
    ];
    return field;
  };

  const handleUpdateAppointmentPrice = async (price?: number) => {
    try {
      if (!price || price < 0) {
        defaultNotification({ failure: 'Price is invalid' });
        return;
      }
      await updateAppointmentPrice({
        variables: {
          filter: {
            id: appointment.id,
          },
          updatedDoc: {
            notaryOffer: price,
          },
        },
      });
      setIsChangeNotaryPrice(false);
      defaultNotification({ success: 'Update appointment price successfully' });
    } catch (error) {
      defaultNotification({ failure: ERRORS.DEFAULT_MUTATION_ERROR });
    }
  };

  return (
    <div className='tab-body-container' style={{ height: '100%' }}>
      <div className='tab-body-header'>
        <div className='header-burger-container'>
          <button className='nav-bar-button' onClick={toggleMenu} type='button'>
            {displayMenuInMobile && <GeneralIcon size='10px' className='icon icon-charvlet-left' />}
            <GeneralIcon size='20px' className='icon icon-menu' />
            {!displayMenuInMobile && <GeneralIcon size='10px' className='icon icon-charvlet-right' />}
          </button>
        </div>
        <div className='title-container'>
          <span className='title'>
            Appointment {appointment.description} -{' '}
            {moment(appointment.date || '').format(FORMAT_DATE_TIME_FOR_DISPLAY)}
          </span>
        </div>
        <Divider type='vertical' className='divider' />

        {isMobile ? (
          <>
            <Button
              onClick={() => {
                setFeeModalVisible(true);
              }}
              style={{ color: '#038fde', margin: '0' }}
              type='text'>
              Fee Detail
            </Button>
            <DefaultModal
              props={{
                visible: feeModalVisible,
                destroyOnClose: true,
                title: 'All Fee Details',
                onCancel: () => {
                  setFeeModalVisible(false);
                },
              }}>
              <InputFieldsGenerator dataFields={feeFieldsForSmallScreen(appointment)} />
            </DefaultModal>
          </>
        ) : (
          <div className='service-fee'>
            {hasNegotiationPrice ? (
              <Popover
                overlayClassName='gx-popover-horizantal'
                placement='bottom'
                overlayStyle={{ whiteSpace: 'pre-line', textAlign: 'justify' }}
                content={
                  <div className='flex w-full text-justify md:flex-col'>
                    <span className='mt-1 text-justify'>
                      After successfully negotiating, the price that you pay this notary changed
                      <span className='text-blue-500'>{` from ${formatCurrency(
                        appointmentPrice.originNotaryPrice,
                      )} to ${formatCurrency(appointmentPrice.notaryPrice)}`}</span>
                    </span>
                  </div>
                }>
                <div className='service-fee__wrapper'>
                  <div className='service-fee__title'>Notary Offer</div>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <div className='service-fee__value service-fee__value__disabled line-through'>
                      {formatCurrency(appointmentPrice.originNotaryPrice)}
                    </div>
                    <div className='service-fee__value ml-2'>{formatCurrency(appointmentPrice.notaryPrice)}</div>
                  </div>
                </div>
              </Popover>
            ) : (
              <div className='service-fee__wrapper'>
                <div className='service-fee__title'>Notary Offer</div>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  {isChangeNotaryPrice ? (
                    <NotaryPriceChangeInput
                      defaultValue={appointmentPrice.originNotaryPrice}
                      onSave={(priceValue: number) => {
                        handleUpdateAppointmentPrice(priceValue);
                      }}
                      onCancel={() => {
                        setIsChangeNotaryPrice(false);
                      }}
                    />
                  ) : (
                    <>
                      <div className='service-fee__value mx-2'>
                        {formatCurrency(appointmentPrice.originNotaryPrice)}
                      </div>

                      {!isProcessingAppointment && isClient && (
                        <div
                          className='service-fee__value'
                          onClick={() => {
                            setIsChangeNotaryPrice(true);
                          }}>
                          <EditOutlined className='cursor-pointer hover:opacity-80' />
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            )}
            {role === RoleEnum.ADMIN && (
              <div className='service-fee__wrapper'>
                <div className='service-fee__title'>Notary Surcharge</div>
                <div className='service-fee__value'>{appointmentPrice.notaryFeePercentage}%</div>
              </div>
            )}
            {isValidToAutoAssign && (
              <div className='automate-assign'>
                <AutoAssignButton
                  appointment={appointment}
                  startPolling={startPolling}
                  stopPolling={stopPolling}
                  refetchAppointment={refetchAppointment}
                />
              </div>
            )}
          </div>
        )}
      </div>
      <div className='tab-body-content'>
        <div className='mt-4'>
          <Row className='gx-m-0 gx-p-0 gx-mb-2'>
            {isMobile && isValidToAutoAssign && (
              <Col span={24} className='gx-d-flex justify-end text-right'>
                <div className='automate-assign'>
                  <AutoAssignButton
                    appointment={appointment}
                    startPolling={startPolling}
                    stopPolling={stopPolling}
                    refetchAppointment={refetchAppointment}
                  />
                </div>
              </Col>
            )}
            {appointment.autoAssignStatus === AutoAssignStatus.PAUSE && (
              <Col span={24} className='gx-mb-2 leading-8'>
                The automation has stopped. If you haven&apos;t found an available notary, you can do a few things to
                increase your chances:
                <br />
                <li>Try increasing your search radius to a larger distance, and running the automation again.</li>
                <li>You can try increasing the notary fee.</li>
                <li>
                  Notaries often provide feedback when they do not accept a job.
                  <Link to={`${getLink(ROUTES.TRANSACTION_DETAIL, { id: appointment?.transaction?.id || '' })}?tab=2`}>
                    &nbsp;Read through the reasons&nbsp;
                  </Link>
                  and see if you can accommodate them.
                </li>
              </Col>
            )}
          </Row>
          <NotaryTable
            selectedAppointment={appointment}
            callbacks={{
              callbackOnSuccess: refetchAppointment,
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default React.memo(AppointmentContent);
