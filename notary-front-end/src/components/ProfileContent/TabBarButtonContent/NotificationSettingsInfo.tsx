import capitalize from 'lodash/capitalize';
import React, { useMemo } from 'react';
import type { IUser } from 'types/user';

const NotificationSettingsInfo: React.FC<{ user: IUser }> = ({ user }) => {
  const emailDisable = useMemo(() => user.emailDisable || {}, [user]);

  return (
    <div>
      <div className='gx-info-content'>
        {Object.entries(emailDisable).map(([type, isDisabled]) => {
          if (type === 'all') {
            if (!isDisabled) return null;
            return <div key={type}>All notifications are disabled</div>;
          }
          return (
            <div key={type}>
              {capitalize(type)} - {!isDisabled ? 'Enabled' : 'Disabled'}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default React.memo(NotificationSettingsInfo);
