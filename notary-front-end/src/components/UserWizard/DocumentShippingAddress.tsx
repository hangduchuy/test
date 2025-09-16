import DocumentShippingAddress from 'components/ProfileContent/DocumentShippingAddress';
import React from 'react';

import type { IUserWizardFormProps } from './types';

const DocumentShippingAddressWizard: React.FC<IUserWizardFormProps> = ({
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
      <DocumentShippingAddress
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

export default React.memo(DocumentShippingAddressWizard);
