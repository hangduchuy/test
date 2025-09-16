import React from 'react';
import { useHistory } from 'react-router';

const ServerError = () => {
  const history = useHistory();

  return (
    <div className='gx-page-error-container'>
      <div className='gx-page-error-content'>
        <div className='gx-error-code gx-mb-4'>500</div>
        <h2 className='gx-text-center'>Something went wrong! Please try again later</h2>
        <p className='gx-text-center'>
          <button className='gx-btn gx-btn-primary' type='button' onClick={() => history.push('/')}>
            Go to Home
          </button>
        </p>
      </div>
    </div>
  );
};

export default ServerError;
