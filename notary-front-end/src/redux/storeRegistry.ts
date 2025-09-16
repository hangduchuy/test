import type { AnyAction, Store } from 'redux';
import type { Persistor } from 'redux-persist';

import type { RootState } from './types';

class StoreRegistry {
  #persistor!: Persistor;

  #store!: Store<RootState, AnyAction>;

  register(state: { store: Store<RootState, AnyAction>; persistor: Persistor }) {
    this.#persistor = state.persistor;
    this.#store = state.store;
  }

  get store() {
    return this.#store;
  }

  get persistor() {
    return this.#persistor;
  }
}

export default new StoreRegistry();
