import type { IChatRoom } from 'types/messages';

export interface ISelectedAppointmentContactState {
  id: string;
  description?: string;
  totalUnreadMessages?: number;
  active: boolean;
  date: string;
  chatRoom: Partial<IChatRoom>;
}
