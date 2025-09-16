import type { RootState } from 'redux/types';
import { EndpointSelector } from 'redux/types';
import { createSelector } from 'reselect';

import type { INotification } from './types';
import { NotificationStatus } from './types';

class NotificationSelector extends EndpointSelector<INotification> {
  constructor() {
    super('notification.data');
  }

  getUnreadNotifications = createSelector([this.getAll], (all) =>
    all.filter((n) => n.status === NotificationStatus.UNREAD),
  );

  // eslint-disable-next-line class-methods-use-this
  isOpen = (state: RootState) => state.notification.isOpen;
}

export default new NotificationSelector();
