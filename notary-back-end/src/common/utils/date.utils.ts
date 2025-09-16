import { DATENAME } from '@common/constants/workday.constant';
import type WorkdayEntity from '@modules/workday/workday.entity';
import type WorktimeEntity from '@modules/worktime/worktime.entity';
import moment from 'moment';

export function changeTimezone(date: Date, tzString: string): Date {
  return new Date(date.toLocaleString('en-US', { timeZone: tzString }));
}

export function getWeekDay(weekDayInd: number): DATENAME {
  switch (weekDayInd) {
    case 0:
      return DATENAME.SUNDAY;
    case 1:
      return DATENAME.MONDAY;
    case 2:
      return DATENAME.TUESDAY;
    case 3:
      return DATENAME.WEDNESDAY;
    case 4:
      return DATENAME.THURSDAY;
    case 5:
      return DATENAME.FRIDAY;
    case 6:
      return DATENAME.SATURDAY;
    default:
      return undefined as unknown as DATENAME;
  }
}

export function checkAvailability(
  workDays: WorkdayEntity[],
  workTimes: WorktimeEntity[],
  userTimezone: string,
  startTime: Date,
  duration: number,
): boolean {
  // user has not setup timezone complete yet
  if (typeof userTimezone !== 'string') {
    return false;
  }
  let isAvailable = false;
  const appointmentDate = changeTimezone(startTime, userTimezone);
  const appointmentWeekDay = getWeekDay(appointmentDate.getDay());

  workDays.forEach((day) => {
    if (day.day === appointmentWeekDay && day.availability === true) {
      workTimes.forEach((time) => {
        if (time.workday === day.id && typeof time.from === 'string' && typeof time.to === 'string') {
          const from = time.from.split(':');
          const to = time.to.split(':');
          const fromHH = +from[0];
          const fromMM = +from[1];
          const toHH = +to[0];
          const toMM = +to[1];

          let appointmentEndDate = new Date();
          appointmentEndDate.setTime(startTime.getTime() + duration * 1000);
          appointmentEndDate = changeTimezone(appointmentEndDate, userTimezone);

          const fromInMinutes = fromHH * 60 + fromMM;
          const toInMinutes = toHH * 60 + toMM;

          const startInMinutes = appointmentDate.getHours() * 60 + appointmentDate.getMinutes();
          const endInMinutes = appointmentEndDate.getHours() * 60 + appointmentEndDate.getMinutes();

          if (startInMinutes >= fromInMinutes && endInMinutes <= toInMinutes) {
            isAvailable = true;
          }
        }
      });
    }
  });
  return isAvailable;
}

/**
 * get the range of day 00:00:01 -> 23:59:59
 * @param date Date
 * @returns startTime endTime
 */
export function getRangeOfDay(date: Date): { startTime: string; endTime: string } {
  return {
    startTime: moment(date).startOf('d').toISOString(),
    endTime: moment(date).endOf('d').toISOString(),
  };
}
