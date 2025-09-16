import type { DayType } from 'constants/days';
import type { IWorkDay } from 'types/workday';
import type { IWorkTime } from 'types/worktime';

export type AvailableTimeType = 'specific' | 'anytime';

export interface ICommonAvailabilityProps {
  currentDayOverlappedStatus: Record<string, Record<string, boolean>>;
  currentDayInvalidTimeRangeError: boolean[];
  currentDayInvalidTimeValueError: boolean[];
}

export interface IAvailabilityDayProps extends ICommonAvailabilityProps {
  dayData: IWorkDay;
  dayIndex: number;
  currentDay: DayType;
  handleAddAvailabilityTime: (dayIndex: number) => void;
  handleClearTime: (dayIndex: number, worktimeIndex: number) => void;
  handlePickTime: (dayIndex: number, value: string, worktimeIndex: number, type: 'from' | 'to') => void;
  handleAvailabilitySwitchChange: (v: boolean, index: number) => void;
  availableTimeTypeData: AvailableTimeType;
  handleChangeAvailableTimeType: (v: AvailableTimeType, index: number) => void;
}

export interface IAvailabilityDayFormProps extends ICommonAvailabilityProps {
  times: IWorkTime[];
  onAddMoreClick: () => void;
  onClearTimeClick: (timeIndex: number) => void;
  onTimePick: (value: string, dataIndex: number, type: 'from' | 'to') => void;
}
