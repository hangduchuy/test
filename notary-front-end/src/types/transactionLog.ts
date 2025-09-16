import type { LoggerActivityTypes } from 'constants/logger';

import type { IUser } from './user';

export interface ITransactionLog {
  id: string;
  createdAt: Date;
  activityType: LoggerActivityTypes;
  details: {
    message: string;
  };
  user: IUser;
}
