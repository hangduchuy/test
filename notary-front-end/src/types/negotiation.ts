import type { IUser } from './user';

export enum NegotiationStatus {
  PENDING = 'PENDING',
  ACCEPTED = 'ACCEPTED',
  REJECTED = 'REJECTED',
}

export interface Negotiation {
  id: string;
  status: NegotiationStatus;
  desiredPrice: number;
  message: string;
  user: IUser;
  createdAt: Date;
}
