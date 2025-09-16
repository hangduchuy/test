import type { IAppointment } from './appointments';
import type { Negotiation } from './negotiation';
import type { Price } from './price';
import type { IUser } from './user';

export enum AssignmentStatus {
  PENDING = 'PENDING',
  REJECTED = 'REJECTED',
  APPROVED = 'APPROVED',
  NEGOTIATING = 'NEGOTIATING',
}

export enum AssignmentNotaryStatus {
  ACCEPTED = 'ACCEPTED',
  PENDING = 'PENDING',
  NEGOTIATED = 'NEGOTIATED',
  REJECTED = 'REJECTED',
}

export interface IAssignment {
  id: string;
  status: AssignmentStatus;
  notary: IUser;
  appointment: IAppointment;
  createdAt: string;
  price: Price;
  latestNegotiation?: Negotiation;
}
