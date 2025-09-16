import type { FC } from 'react';
import React from 'react';
import type { FallbackProps } from 'react-error-boundary';

import ROUTES from './constants/route';

export const ErrorFallback: FC<FallbackProps> = ({ resetErrorBoundary }) => {
  return (
    <div className='error-fallback' role='alert'>
      <div>
        <p className='main-text'>Something went wrong!</p>
        <button className='reset-button' type='button' onClick={resetErrorBoundary}>
          Reload
        </button>
        <button
          className='gx-ml-2'
          type='button'
          onClick={() => {
            window.location = ROUTES.DASHBOARD as unknown as Location;
          }}>
          To Homepage
        </button>
      </div>
    </div>
  );
};
