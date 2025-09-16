// import { RecordOf } from 'immutable';
// import { RootState } from 'redux/types';
// import { persistReducer } from 'redux-persist';

// import localStorage from 'redux-persist/es/storage';
import UserReducer from './user.reducer';
// import { AuthState } from './types';

// const userPersistConfig = {
//   key: 'user',
//   storage: localStorage,
//   whitelist: ['data.id'],
// };

// const userReducer = persistReducer(userPersistConfig, UserReducer.getReducer);

export default UserReducer;
