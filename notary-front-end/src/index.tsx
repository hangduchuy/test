import { ErrorFallback } from 'ErrorFallback';
import React from 'react';
import ReactDOM from 'react-dom';
import { ErrorBoundary } from 'react-error-boundary';

import NextApp from './NextApp';

ReactDOM.render(
  // Wrap App inside AppContainer
  <ErrorBoundary
    FallbackComponent={ErrorFallback}
    onReset={() => {
      window.location.reload();
    }}
    onError={(error) => {
      console.error('An error occurred leading to ErrorFallback component got rendered\n', error);
    }}>
    <NextApp />
  </ErrorBoundary>,
  document.getElementById('root'),
);
