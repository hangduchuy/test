import Payment from 'components/ProfileContent/Payment';
import React from 'react';

import type { IUserWizardFormProps } from './types';

const PaymentAddressWizard: React.FC<IUserWizardFormProps> = ({
  userInfo,
  buttonLabel,
  isActive,
  btnContainerQuerySelector,
  onClickNext,
  refetch,
}) => {
  const onSubmit = () => {
    onClickNext?.();
  };

  return (
    <div className='last-fill-remaining-space'>
      <Payment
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

export default React.memo(PaymentAddressWizard);
