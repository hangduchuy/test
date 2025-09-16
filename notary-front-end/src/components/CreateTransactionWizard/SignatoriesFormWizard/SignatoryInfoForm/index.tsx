import { Col, Row } from 'antd';
import classNames from 'classnames';
import ButtonWithSpinner from 'components/common/ButtonWithSpinner';
import type { IAddSignatoryFormProps } from 'components/CreateTransactionWizard/types';
import InputFieldsGenerator from 'components/InputFieldsGenerator';
import { useYupForm } from 'hooks/useYupForm';
import React, { useMemo } from 'react';
import { useDispatch } from 'react-redux';
import TransactionWizardAction from 'redux/transaction-wizard/transaction-wizard.action';
import type { TransactionWizardArrayElement } from 'redux/transaction-wizard/types';
import type { InputProps } from 'types/profile';
import { v4 as uuidv4 } from 'uuid';
import type * as Yup from 'yup';

import type { AddSignatoryFormikValues } from './types';
import { AddSignatoryFormValidationSchema } from './validationSchema';

type FormValues = Yup.InferType<typeof AddSignatoryFormValidationSchema>;

const SignatoryInfoForm: React.FC<IAddSignatoryFormProps> = ({ onDone, editData, setShowAddForm, lockedEmail }) => {
  const dispatch = useDispatch();
  const isEditing = !!editData;
  const formFields: InputProps[] = useMemo(
    () => [
      {
        name: 'phone',
        placeholder: 'Phone number',
        inputSettings: { isPhoneNumber: true },
        sideFields: [{ placeholder: 'Email', name: 'email', size: 12, disabled: true }],
      },
      {
        placeholder: 'Last Name',
        name: 'lastName',
        sideFields: [{ placeholder: 'First Name', name: 'firstName', size: 12 }],
      },
    ],
    [],
  );

  const existingSig = editData;
  const initialValues: AddSignatoryFormikValues = {
    firstName: existingSig?.firstName || '',
    lastName: existingSig?.lastName || '',
    email: lockedEmail || existingSig?.email || '',
    phone: existingSig?.phone || '',
  };

  const dispatchEditingSigData = (
    inputs: Omit<TransactionWizardArrayElement<'step2', 'reduxSignatories'>, 'isEditing'>,
  ) => {
    dispatch(
      TransactionWizardAction.editStepElement('step2', {
        ...inputs,
        isEditing: false,
      }),
    );
  };

  const onSubmit = async (values: FormValues) => {
    onDone?.();

    if (isEditing) {
      dispatchEditingSigData({
        ...values,
        isSelected: editData.isSelected,
        tempId: editData.tempId,
      });
    } else {
      dispatch(
        TransactionWizardAction.addStepElement('step2', {
          ...values,
          isSelected: true,
          isEditing: false,
          tempId: uuidv4(),
        }),
      );
      setShowAddForm(false);
    }
  };

  const { ReactHookForm } = useYupForm({
    defaultValues: initialValues,
    schema: AddSignatoryFormValidationSchema,
  });

  return (
    <>
      <div className={classNames('p-4 my-4 bg-primary-100 rounded-xl')}>
        <ReactHookForm className='gx-form-row0' onSubmit={onSubmit}>
          <InputFieldsGenerator formFields={formFields} />
          <Row>
            <Col flex='auto' className='ml-4 mt-3'>
              <ButtonWithSpinner
                spinnerColor='#038fde'
                bgColor='transparent'
                buttonType='ghost'
                htmlType='submit'
                width={isEditing ? undefined : 'auto'}
                className=' !border-primary !border hover:opacity-70'
                color='#038fde'>
                {isEditing ? 'Save' : 'Add and select'}
              </ButtonWithSpinner>
              <ButtonWithSpinner
                onClick={() => {
                  if (!isEditing) setShowAddForm(false);
                  else {
                    dispatchEditingSigData(editData);
                  }
                }}
                buttonType='text'
                color='#E41E4D'>
                {isEditing ? 'Cancel' : 'Close'}
              </ButtonWithSpinner>
            </Col>
          </Row>
        </ReactHookForm>
      </div>
    </>
  );
};

export default SignatoryInfoForm;
