import type { IUser } from './user';

export interface IUserFavorite {
  id: string;
  user: IUser;
  favoredUser: IUser;
}
