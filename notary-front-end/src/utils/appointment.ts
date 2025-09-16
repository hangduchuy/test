import moment from 'moment';
import { ScheduledNotaryType } from 'services/graphql/_generated_/hooks-types';
import type { IAssignment } from 'types/appointmentAssignments';
import { AssignmentStatus } from 'types/appointmentAssignments';
import type { IAppointment } from 'types/appointments';
import type { DisplayPrice, Fee, Price } from 'types/price';

import { formatCurrency } from './utils';

export const getPriceByAppointmentType = (appointment: IAppointment, price?: Price): Fee => {
  const appointmentPrice = price || appointment.price;

  const systemFee =
    appointment.type === ScheduledNotaryType.IN_PERSON
      ? appointmentPrice?.systemInPersonFee
      : appointmentPrice?.systemRONFee;
  const notaryFee =
    appointment.type === ScheduledNotaryType.IN_PERSON
      ? appointmentPrice?.notaryInPersonOffer
      : appointmentPrice?.notaryRONOffer;

  return {
    systemFee: systemFee || 0,
    notaryFee: notaryFee || 0,
    notaryFeePercentage: appointmentPrice?.notaryFeePercentage || 0,
  };
};

export const calculatePrice = ({
  systemFee,
  notaryFeePercentage,
  mainNotaryPrice,
  originNotaryPrice,
}: {
  systemFee: number;
  notaryFeePercentage: number;
  mainNotaryPrice: number;
  originNotaryPrice?: number;
}): DisplayPrice => {
  const clientTotalFee = systemFee + mainNotaryPrice;
  const originTotalFee = systemFee + (originNotaryPrice || mainNotaryPrice);

  const appChargedFromNotary = Math.ceil(notaryFeePercentage * (mainNotaryPrice / 100));
  const appIncomeFromClient = clientTotalFee + appChargedFromNotary;
  const notaryIncome = mainNotaryPrice - appChargedFromNotary;
  return {
    notaryPrice: mainNotaryPrice,
    systemFee,
    originNotaryPrice: originNotaryPrice || mainNotaryPrice,
    notaryFeePercentage,
    originTotalFee,
    clientTotalFee,
    appIncome: appIncomeFromClient,
    appChargedFromNotary,
    notaryIncome,
  };
};

export const getAppointmentPrice = (appointment: IAppointment): DisplayPrice => {
  const { mainPrice, price } = appointment;
  const { systemFee, notaryFee, notaryFeePercentage } = getPriceByAppointmentType(appointment, price);
  const { notaryFee: mainNotaryPrice } = getPriceByAppointmentType(appointment, mainPrice);
  return calculatePrice({ systemFee, notaryFeePercentage, mainNotaryPrice, originNotaryPrice: notaryFee });
};

export const getNotaryPendingAssignmentPrice = (appointment: IAppointment): DisplayPrice => {
  const notaryAssignment = appointment.assignments?.find(
    (assignment) =>
      assignment.status === AssignmentStatus.NEGOTIATING || assignment.status === AssignmentStatus.PENDING,
  );
  if (!notaryAssignment || !notaryAssignment.price) {
    return getAppointmentPrice(appointment);
  }
  const { systemFee, notaryFee, notaryFeePercentage } = getPriceByAppointmentType(appointment, notaryAssignment.price);

  return calculatePrice({ systemFee, notaryFeePercentage, mainNotaryPrice: notaryFee });
};

export const getLatestAssignment = (assignments?: IAssignment[]): IAssignment | undefined => {
  const sortedAssignments = assignments?.slice()?.sort((a, b) => moment(a?.createdAt).diff(moment(b?.createdAt)));
  return sortedAssignments ? sortedAssignments[sortedAssignments.length - 1] : undefined;
};

export const displayPrice = (value?: number): string => (value ? formatCurrency(value) : 'Not Available');
