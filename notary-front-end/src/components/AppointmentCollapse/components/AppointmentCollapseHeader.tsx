import { Tooltip } from 'antd';
import AppointmentStatusComponent from 'components/AppointmentCommon/AppointmentStatus';
import ButtonWithSpinner from 'components/common/ButtonWithSpinner';
import RateButton from 'components/RateButton';
import { SearchIcon } from 'components/SvgIcons';
import { IconStyled } from 'components/Transaction/styled';
import UserShortDisplay from 'components/UserInfo/UserShortDisplay';
import { FORMAT_DATE_TIME_FOR_DISPLAY } from 'constants/days';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import useRoleCheck from 'hooks/useRoleCheck';
import moment from 'moment';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { AppointmentStatus } from 'services/graphql/_generated_/hooks-types';
import type { AppointmentCollapseProps, IAppointment } from 'types/appointments';
import { DocumentStatus } from 'types/appointments';
import type { ICommonUser } from 'types/user';

import AppointmentCollapseDocumentStatus from './AppointmentCollapseDocumentStatus';

const AppointmentCollapseHeader: React.FC<
  AppointmentCollapseProps & {
    appointment?: IAppointment;
    assigners?: ICommonUser[];
  }
> = ({
  appointment,
  assigners,
  isAllowAction,
  onEditAppointmentClick,
  onRemoveAppointmentClick,
  onViewNotaryInformationClick,
  onVoteClick,
}) => {
  const currentUser = useCurrentLoggedInUser();
  const { isClient } = useRoleCheck();
  const { t } = useTranslation();

  const date = moment(appointment?.date || '').format(FORMAT_DATE_TIME_FOR_DISPLAY);
  const { notary, ratings } = appointment || {};
  const appointmentToActionStatuses = [
    AppointmentStatus.OPEN,
    AppointmentStatus.REQUESTED,
    AppointmentStatus.CANCELLED,
  ];
  const isAppointmentCompleted = appointment?.status === AppointmentStatus.COMPLETED;
  const isValidAppointmentToAction =
    isAllowAction && appointment?.status && appointmentToActionStatuses.includes(appointment.status);

  const showDocumentStatuses = [
    DocumentStatus.ACCEPTED,
    DocumentStatus.MAILED,
    DocumentStatus.REJECTED,
    DocumentStatus.SCANNED,
  ];
  const isShowDocumentStatus =
    appointment?.documentStatus && showDocumentStatuses.includes(appointment?.documentStatus);

  const isAssigner = assigners?.some((assigner) => assigner.id === currentUser.id);
  const isNewVote = !ratings?.some((rating) => rating?.raterUser.id === currentUser.id);
  const isValidToVote = isNewVote && isClient && isAppointmentCompleted && isAssigner;

  return (
    <div className='flex justify-between'>
      <div className='flex flex-col gap-1'>
        <span className='select-none'>{date}</span>
        <div className='flex gap-1'>
          {notary ? (
            <div
              className='appointment-collapse-notary flex items-center gap-1'
              onClick={(e) => {
                e.stopPropagation();
              }}>
              <span>Notary:</span>
              <span className='text-dark-color text-base font-medium'>
                <UserShortDisplay
                  user={notary}
                  appointmentData={appointment}
                  onViewNotaryInformationClick={onViewNotaryInformationClick}
                  hasFavorite
                  hiddenAvatar
                />
              </span>
              {isValidToVote && onVoteClick && (
                <RateButton
                  style={{
                    height: 'unset',
                    lineHeight: 'inherit',
                    margin: 0,
                    paddingInline: '0.5rem',
                    width: 'unset',
                  }}
                  onVoteClick={onVoteClick}
                  appointment={appointment}
                />
              )}
              <Link to={`appointment/${appointment?.id}`} className='h-full pl-1 hover:opacity-70'>
                <Tooltip title={t('appointment.manage')} placement='top'>
                  <div className='border-primary-color flex h-full items-center gap-1 rounded-md border px-2'>
                    <span>Manage</span>
                  </div>
                </Tooltip>
              </Link>
            </div>
          ) : (
            <div className='appointment-collapse-header-action'>
              <div
                className='text-primary-color hover:opacity-70'
                onClick={(e) => {
                  e.stopPropagation();
                }}>
                <Link to={`appointment/${appointment?.id}`} className='flex'>
                  <SearchIcon size={16} color='#038fde' /> <span className='select-none pl-1'>Search Notary</span>
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
      <div className='appointment-collapse-manage flex items-center'>
        <div className='appointment-collapse-manage-item appointment-collapse-status flex cursor-default select-none'>
          <span className='text-label-color pr-2'>Status:</span>
          <AppointmentStatusComponent status={appointment?.status} autoAssignStatus={appointment?.autoAssignStatus} />
        </div>
        {isValidAppointmentToAction && isClient && (
          <div
            className='appointment-collapse-manage-item appointment-collapse-action custom-border relative cursor-pointer'
            style={{
              paddingLeft: '0.5rem',
            }}>
            <ButtonWithSpinner
              className='gx-mx-0 edit-appointment'
              bgColor='transparent'
              bgColorOnHover='transparent'
              buttonType='default'
              color='grey'
              border='none'
              width='auto'
              colorOnHover='#038fde'
              onClick={(e) => {
                e.stopPropagation();
                onEditAppointmentClick?.(appointment);
              }}>
              <IconStyled className='icon icon-edit' />
            </ButtonWithSpinner>
            <ButtonWithSpinner
              className='delete-appointment'
              bgColor='transparent'
              bgColorOnHover='transparent'
              buttonType='default'
              border='none'
              width='auto'
              color='grey'
              colorOnHover='red'
              onClick={(e) => {
                e.stopPropagation();
                onRemoveAppointmentClick?.(appointment);
              }}>
              <IconStyled className='icon icon-trash' />
            </ButtonWithSpinner>
          </div>
        )}
        {isClient && isShowDocumentStatus && (
          <div className='custom-border appointment-collapse-manage-item relative flex cursor-default select-none italic'>
            <span className='text-label-color pr-2'>Status:</span>
            <AppointmentCollapseDocumentStatus appointment={appointment} />
          </div>
        )}
      </div>
    </div>
  );
};

export default React.memo(AppointmentCollapseHeader);
