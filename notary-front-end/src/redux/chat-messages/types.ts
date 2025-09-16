import type { IMessage } from 'types/messages';

export interface IChatMessagesState {
  data: Record<string, IMessage[]>;
}
