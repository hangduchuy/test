import { useMutation } from '@apollo/client';
import Availability from 'components/ProfileContent/Availability';
import React from 'react';
import { UPDATE_USER } from 'services/graphql/mutations/users';

import type { IUserWizardFormProps } from './types';

const AvailabilityWizard: React.FC<IUserWizardFormProps> = ({
  userInfo,
  onClickNext,
  buttonLabel,
  isActive,
  btnContainerQuerySelector,
  refetch,
}) => {
  const [mutateUser] = useMutation(UPDATE_USER);

  const onSubmit = () => {
    onClickNext?.();
  };
  return (
    <div className='last-fill-remaining-space'>
      <Availability
        user={userInfo}
        btnContainerQuerySelector={btnContainerQuerySelector}
        submitButtonLabel={buttonLabel}
        hideSaveButton={!isActive}
        onSubmitCallback={onSubmit}
        showNotificationOnSuccess={false}
        refetchUserData={refetch}
        mutateUser={mutateUser}
      />
    </div>
  );
};

export default React.memo(AvailabilityWizard);
