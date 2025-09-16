import { Space } from 'antd';
import AppointmentCollapse from 'components/AppointmentCollapse';
import EmptyData from 'components/common/EmptyData';
import { AddIcon } from 'components/SvgIcons/AddIcon';
import React from 'react';
import { useTranslation } from 'react-i18next';
import type { AppointmentCollapseProps, IAppointment } from 'types/appointments';
import type { GeneralFunction } from 'types/common';
import type { ICommonUser } from 'types/user';

import SectionHeader from '../SectionHeader';

const AppointmentList: React.FC<
  AppointmentCollapseProps & {
    appointments?: IAppointment[];
    assigners?: ICommonUser[];
    onAddAppointmentClick?: GeneralFunction;
  }
> = ({
  appointments,
  assigners,
  isAllowAction,
  onAddAppointmentClick,
  onEditAppointmentClick,
  onRemoveAppointmentClick,
  onViewNotaryInformationClick,
  onVoteClick,
}) => {
  const { t } = useTranslation();

  return (
    <div className='flex h-full flex-col'>
      <SectionHeader
        title='Appointments'
        className='transaction-detail-header justify-start gap-4'
        count={appointments?.length || 0}
        rightIcon={<AddIcon size={18} color='#038fde' />}
        onRightIconClick={onAddAppointmentClick}
        explain={t('question.appointment')}
        isAllowAction={isAllowAction}
      />
      <Space
        direction='vertical'
        className='mt-3 w-full'
        style={{
          overflow: 'auto',
          maxHeight: '840px',
          height: '840px',
        }}>
        {appointments && appointments.length > 0 ? (
          appointments.map((appointment) => (
            <AppointmentCollapse
              key={appointment.id}
              appointment={appointment}
              assigners={assigners}
              onEditAppointmentClick={onEditAppointmentClick}
              onRemoveAppointmentClick={onRemoveAppointmentClick}
              onVoteClick={onVoteClick}
              onViewNotaryInformationClick={onViewNotaryInformationClick}
              isAllowAction={isAllowAction}
            />
          ))
        ) : (
          <EmptyData />
        )}
      </Space>
    </div>
  );
};

export default React.memo(AppointmentList);
