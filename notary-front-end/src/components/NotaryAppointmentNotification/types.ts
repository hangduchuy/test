import type { IAppointment } from '../../types/appointments';
import type { IAddress } from '../../types/transaction';

export interface INotaryAppointments {
  currentAppointments: IAppointment[];
  address: IAddress;
  date: string;
  description: string;
  distance: number;
  price: number;
  notaryFeePercentage: number;
  notarySystemFee: number;
  duration: number;
  assignmentId: string;
}
