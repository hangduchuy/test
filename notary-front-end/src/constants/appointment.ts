import { AppointmentStatus } from 'services/graphql/_generated_/hooks-types';
import { NotaryAppointmentModalEnum } from 'types/appointments';

export const MODAL_TYPE_PROPS = Object.values(NotaryAppointmentModalEnum);

export const SWEET_ALERT_TYPE_PROPS = [
  NotaryAppointmentModalEnum.MAIL_COMPLETE,
  NotaryAppointmentModalEnum.UPLOAD_COMPLETE,
  NotaryAppointmentModalEnum.COMPLETE_APPOINTMENT,
];

export const NUMBER_OF_NOTARY_REFRESHING_TIME = 30000; // 30 seconds

export const NOTARY_DEAL_OPTION = {
  PAY_TOO_LOW: 'Pay Too Low',
  TOO_FAR_AWAY: 'Too Far Away',
  OTHER: 'Other',
};

export const NOTARY_DEAL_OPTION_EXTRA_CONTENT = {
  'Pay Too Low':
    'If you think it can negotiable, please type your expect price so that the clients can adjust. If not, you can reject this appointment',
  'Too Far Away':
    'If you think it can negotiable, please type your expect price so that the clients can adjust. If not, you can reject this appointment',
  Other:
    'If you think it can negotiable, please type your expect price so that the clients can adjust. If not, you can reject this appointment',
};

export const NOTARY_DEAL_TYPE = {
  NEGOTIATE: 'negotiate',
  REJECT: 'reject',
};

export const approvedAppointmentStatuses = [AppointmentStatus.APPROVED, AppointmentStatus.COMPLETED];
export const processingAppointmentStatuses = [
  AppointmentStatus.OPEN,
  AppointmentStatus.REQUESTED,
  AppointmentStatus.CANCELLED,
];
