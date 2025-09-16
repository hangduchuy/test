import type AppNotification from '@modules/notification/notification.entity';

export type NotificationInput = Partial<AppNotification> & Required<Pick<AppNotification, 'receiver' | 'title'>>;
