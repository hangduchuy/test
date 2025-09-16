import 'styles/vendors/style';
import 'styles/tailwind.css';
import 'styles/wieldy.less';
import './locales/i18n';

import { ApolloProvider } from '@apollo/client';
import Nprogress from 'nprogress';
import React from 'react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import configureStore from 'redux/configStore';
import storeRegistry from 'redux/storeRegistry';
import { PersistGate } from 'redux-persist/integration/react';
import apolloClient from 'services/graphql/config';

import App from './containers/App';

const state = configureStore();
storeRegistry.register(state);

Nprogress.configure({
  showSpinner: false,
});

const NextApp = () => {
  return (
    <Provider store={storeRegistry.store}>
      <PersistGate loading={null} persistor={storeRegistry.persistor}>
        <ApolloProvider client={apolloClient}>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </ApolloProvider>
      </PersistGate>
    </Provider>
  );
};

export default NextApp;
