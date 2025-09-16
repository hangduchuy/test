import classNames from 'classnames';
import React from 'react';

const StagingTag = ({ className = '' }) => {
  const { VITE_ENV } = import.meta.env;
  const isStaging = VITE_ENV === 'staging';

  return isStaging ? (
    <div className={classNames('staging-tag', className)}>
      <img src='/staging-tag.svg' alt='staging-tag' />
    </div>
  ) : null;
};

export default StagingTag;
