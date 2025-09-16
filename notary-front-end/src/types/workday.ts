import type { IWorkTime } from './worktime';

export interface IWorkDay {
  availability: boolean;
  worktimes: IWorkTime[];
  day: string;
  id?: string;
  user?: string;
}
