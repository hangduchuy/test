import NotaryServiceTypes from 'components/ProfileContent/NotaryServiceTypes/NotaryServiceTypes';
import React from 'react';

import type { IUserWizardFormProps } from './types';

const NotaryServiceTypesWizard: React.FC<IUserWizardFormProps> = ({
  userInfo,
  onClickNext,
  buttonLabel,
  isActive,
  btnContainerQuerySelector,
  refetch,
}) => {
  const onSubmit = () => {
    onClickNext?.();
  };
  return (
    <div className='last-fill-remaining-space'>
      <NotaryServiceTypes
        user={userInfo}
        btnContainerQuerySelector={btnContainerQuerySelector}
        submitButtonLabel={buttonLabel}
        hideSaveButton={!isActive}
        onSubmitCallback={onSubmit}
        showNotificationOnSuccess={false}
        refetchUserData={refetch}
      />
    </div>
  );
};

export default React.memo(NotaryServiceTypesWizard);
