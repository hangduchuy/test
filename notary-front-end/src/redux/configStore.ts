import type { Store } from 'redux';
import { applyMiddleware, compose, legacy_createStore as createStore } from 'redux';
import type { PersistConfig, PersistedState, Persistor } from 'redux-persist';
import { persistReducer, persistStore } from 'redux-persist';
import localStorage from 'redux-persist/es/storage';
import createSagaMiddleware from 'redux-saga';

import handlePersistUpgrade from './handlePersistUpgrade';
import { stateTransformation } from './helpers';
import createRootReducer from './rootReducer';
import rootSaga from './rootSaga';
import type { RootState } from './types';

handlePersistUpgrade();

// - Using separated persistReducer would make the initial values always be overwritten with nulls as persist/PERSIST action dispatched
// - In most cases just include the reducer you want to persist in whitelist of the root persistConfig, do some transformations if needed
const persistConfig: PersistConfig<RootState> = {
  key: 'root',
  whitelist: ['user', 'settings', 'auth'],
  transforms: [stateTransformation],
  storage: localStorage,
};

const persistedReducer = persistReducer(persistConfig, createRootReducer());

const sagaMiddleware = createSagaMiddleware();

const middlewares = [sagaMiddleware];

// @ts-ignore
// eslint-disable-next-line no-underscore-dangle
const composeEnhancers = window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__ || compose;

export default function configureStore(preloadedState?: RootState & PersistedState): {
  store: Store<RootState>;
  persistor: Persistor;
} {
  const store = createStore(
    persistedReducer, // root reducer with router state
    preloadedState,
    composeEnhancers(applyMiddleware(...middlewares)),
  );

  if (import.meta.hot) {
    import.meta.hot.accept('./rootReducer', (createRootReducer2) => {
      // eslint-disable-next-line no-restricted-globals
      const persistedReducer2 = persistReducer(persistConfig, createRootReducer2!.default(history));
      store.replaceReducer(persistedReducer2);
    });
  }

  const persistor = persistStore(store);

  sagaMiddleware.run(rootSaga);

  return { store, persistor };
}
