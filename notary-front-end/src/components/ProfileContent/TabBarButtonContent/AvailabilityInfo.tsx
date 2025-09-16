import type { DayType } from 'constants/days';
import DAYS from 'constants/days';
import get from 'lodash/get';
import React from 'react';
import type { IUser } from 'types/user';
import type { IWorkTime } from 'types/worktime';

const AvailabilityInfo: React.FC<{ user: IUser }> = ({ user }) => {
  const { availability } = user;

  const renderAvailabilitySet = (day: DayType, index: number) => {
    const workDate = availability.find((av) => av.day.toLowerCase() === day.toLowerCase());
    if (!workDate) return null;
    const date = (workDate.day || '').slice(0, 3).toLowerCase();
    const worktimes: IWorkTime[] = get(workDate, 'worktimes', []);
    const isAvalaible = get(workDate, 'availability', false);

    return (
      <div className='col-wrapper' key={workDate.id || `workday-${index}`}>
        <div className='col-left'>{date}</div>
        <div className='col-right'>
          {isAvalaible && worktimes.length > 0 ? (
            worktimes.map((time: IWorkTime) => (
              <div key={time.id || `worktime-${index}`}>{`${time.from} - ${time.to}`}</div>
            ))
          ) : (
            <div>None</div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className='gx-collumn-container'>
      <div className='gx-info-content mb-4'>
        Maximum Travel Distance: {user?.maximumDistance ? user.maximumDistance : 'None'} miles
      </div>
      {DAYS.map(renderAvailabilitySet)}
    </div>
  );
};

export default React.memo(AvailabilityInfo);
