import type { Direction } from '@common/constants/document.constant';
import type { RoleType } from '@common/constants/user.constant';

export interface IDocumentLog {
  id?: string;
  name?: string;
  direction?: Direction;
  userId?: string;
  email?: string;
  role?: RoleType;
}

export interface IActivityLog extends IDocumentLog {
  message?: string;
}
