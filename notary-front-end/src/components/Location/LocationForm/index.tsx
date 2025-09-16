/* eslint-disable react/no-array-index-key */
import ButtonWithSpinner from 'components/common/ButtonWithSpinner';
import { ConfirmButton } from 'components/common/DefaultFormButton';
import { useYupForm } from 'hooks/useYupForm';
import React from 'react';
import type { ILocationFormProps } from 'types/location';

import { useLocationFormProps } from './hooks';

const LocationForm: React.FC<ILocationFormProps> = ({ refetchLocation, closeModal }) => {
  const {
    currentFormStep,
    initialValues,
    hasNext,
    hasPrevious,
    onNext,
    onPrevious,
    onSubmit,
    schema,
    formComponentsBySteps,
    submitLoading,
  } = useLocationFormProps({
    callbackOnSuccess: () => {
      refetchLocation?.();
      closeModal?.();
    },
  });

  const { methods, ReactHookForm } = useYupForm({
    schema,
    defaultValues: initialValues,
  });

  const onSubmitForm = (v: Record<string, any>) => {
    if (hasNext) {
      onNext(v);
    } else {
      onSubmit(v, methods.reset);
    }
  };

  return (
    <ReactHookForm onSubmit={onSubmitForm} className='gx-signin-form gx-form-row0'>
      {formComponentsBySteps.map(({ component }, index) => (
        <div
          className='overflow-y-auto'
          key={index}
          style={{ display: index === currentFormStep ? undefined : 'none' }}>
          {component}
        </div>
      ))}
      <div className='border-gray-border m-0 flex justify-center border-t p-4'>
        <ConfirmButton isLoading={submitLoading} htmlType='submit'>
          {hasNext ? 'Next' : 'Create'}
        </ConfirmButton>
        {hasPrevious && (
          <ButtonWithSpinner bgColor='white' color='#2A3037' colorOnHover='inherit' onClick={onPrevious}>
            Previous
          </ButtonWithSpinner>
        )}
      </div>
    </ReactHookForm>
  );
};

export default React.memo(LocationForm);
