import { persistReducer } from 'redux-persist';
import localStorage from 'redux-persist/es/storage';

import AuthReducer from './auth.reducer';

const authPersistConfig = {
  key: 'auth',
  storage: localStorage,
  blacklist: ['isSigningIn', 'isGettingToken'],
};

const authReducer = persistReducer(authPersistConfig, AuthReducer.getReducer);

export default authReducer;
