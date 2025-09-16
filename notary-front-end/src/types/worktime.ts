export enum WorktimeInputStatus {
  DANGER = 'DANGER',
  DEFAULT = 'DEFAULT',
}

export interface IWorkTime {
  from: string;
  to: string;
  id?: string;
  workday?: string;
}
