import type { RecordOf } from 'immutable';
import type { RootState } from 'redux/types';
import { createSelector } from 'reselect';

// import { createSelector } from 'reselect';
import type { IChatMessagesState } from './types';

class ChatMessagesSelector {
  static selectChatMessages = (state: RootState): RecordOf<IChatMessagesState> => state.chatMessages;

  static getMessages = createSelector(
    [ChatMessagesSelector.selectChatMessages],
    (chatMessages) => chatMessages.data || [],
  );
}

export default ChatMessagesSelector;
