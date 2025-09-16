import type { IAppointment } from './appointments';
import type { IUser } from './user';

export interface IUserRating {
  id: string;
  appointment: IAppointment;
  raterUser: IUser;
  ratedUser: IUser;
  review: string;
  rating: number;
  createdAt: Date;
}

export enum RatingModalEnum {
  VOTE_USER = 'vote-user',
  VIEW_INFORMATION = 'view-information',
}
export type RatingModalType = `${RatingModalEnum}`;
