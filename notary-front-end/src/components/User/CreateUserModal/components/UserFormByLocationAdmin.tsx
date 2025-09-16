/* eslint-disable react/no-array-index-key */
import CircularProgress from 'components/CircularProgress';
import ButtonWithSpinner from 'components/common/ButtonWithSpinner';
import ErrorContainer from 'components/ErrorContainer';
import { useYupForm } from 'hooks/useYupForm';
import React, { useCallback, useState } from 'react';
import SweetAlert from 'react-bootstrap-sweetalert';
import { useTranslation } from 'react-i18next';
import type { GeneralFunction } from 'types/common';
import type * as Yup from 'yup';

import { ActionButtonStyled } from '../styled';
import { useUserFormPropsByLocationAdmin } from './hooks';

// const locations: ILocation[] = [
//   {
//     id: '1',
//     name: 'Location A',
//     address: '1 Nguyen Khoai, Ho chi minh city',
//   },
//   {
//     id: '12',
//     name: 'Location B',
//     address: '5 Nguyen Khoai, Ho chi minh city',
//   },
//   {
//     id: '13',
//     name: 'Location C',
//     address: '9 Nguyen Khoai, Ho chi minh city',
//   },
// ];

const UserFormByLocationAdmin: React.FC<{
  onCloseModal: any;
  refetchUserData?: (...args: any[]) => any;
  onSubmit?: GeneralFunction;
  formInitialValues?: any;
}> = ({ onCloseModal, refetchUserData }) => {
  const [confirmPopUpState, setConfirmPopUpState] = useState(false);
  const [error, setError] = useState<string>('');

  const { t } = useTranslation();

  const onCreateUserSuccessPopUpConfirm = useCallback(() => {
    setError('');
    setConfirmPopUpState(false);
    onCloseModal();
  }, []);

  const {
    onNext,
    onPrevious,
    onSubmit: onSubmitDefault,
    schema,
    loading,
    initialValues,
    currentStep,
    formComponentsBySteps,
    submitLoading,
  } = useUserFormPropsByLocationAdmin({
    // locations,
    callbackOnSuccess: () => {
      refetchUserData?.();
      setConfirmPopUpState(true);
    },
  });

  const { methods, ReactHookForm } = useYupForm({
    defaultValues: initialValues as any,
    schema,
  });

  const onSubmitForm = useCallback(
    (values: Yup.InferType<typeof schema>) => {
      if (onNext) onNext?.(values);
      else if (onSubmitDefault) {
        onSubmitDefault(values, methods.reset);
      }
    },
    [onSubmitDefault, onNext, methods.reset],
  );

  return (
    <>
      {loading && <CircularProgress />}
      {!loading && (
        <ReactHookForm className='gx-signin-form gx-form-row0' onSubmit={onSubmitForm}>
          {formComponentsBySteps.map(({ component }, index) => (
            <div
              key={index}
              className='overflow-y-auto p-4'
              style={{ display: index === currentStep ? undefined : 'none' }}>
              {component}
            </div>
          ))}
          <div className='border-gray-border m-0 flex justify-center border-t p-4'>
            <ActionButtonStyled isLoading={submitLoading} htmlType='submit'>
              {onNext ? 'Next' : 'Invite'}
            </ActionButtonStyled>
            {onPrevious && (
              <ButtonWithSpinner bgColor='white' color='#2A3037' colorOnHover='inherit' onClick={onPrevious}>
                Previous
              </ButtonWithSpinner>
            )}
          </div>
        </ReactHookForm>
      )}
      {error && (
        <ErrorContainer>
          <span>{error}</span>
        </ErrorContainer>
      )}
      <SweetAlert
        show={confirmPopUpState}
        success
        title={t('userProfile.inviteUserPopUp.title')}
        onConfirm={onCreateUserSuccessPopUpConfirm}>
        {t('userProfile.inviteUserPopUp.content')}
      </SweetAlert>
    </>
  );
};

export default React.memo(UserFormByLocationAdmin);
