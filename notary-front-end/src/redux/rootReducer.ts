import type { Reducer } from 'redux';
import { combineReducers } from 'redux';

import AuthReducer from './auth/auth.reducer';
import ChatMessagesReducer from './chat-messages/chat-messages.reducer';
import commonReducer from './common/common.reducer';
import FileReducer from './file/file.reducer';
import notificationReducer from './notification/notification.reducer';
import SearchReducer from './search/search.reducer';
import SelectedAppointmentContactReducer from './selected-contact/selected-contact.reducer';
import settingsReducer from './settings/settings.reducer';
import TransactionWizardReducer from './transaction-wizard/transaction-wizard.reducer';
import type { RootState } from './types';
import UserReducer from './user/user.reducer';

const createRootReducer = (): Reducer<RootState> => {
  const rootState = {
    settings: settingsReducer,
    auth: AuthReducer.getReducer,
    user: UserReducer.getReducer,
    common: commonReducer,
    file: FileReducer.getReducer,
    notification: notificationReducer,
    search: SearchReducer.getReducer,
    selectedAppointmentContact: SelectedAppointmentContactReducer.getReducer,
    chatMessages: ChatMessagesReducer.getReducer,
    transactionWizard: TransactionWizardReducer.getReducer,
  };

  return combineReducers(rootState);
};

export default createRootReducer;
