import { Col, Row } from 'antd';
import ButtonWithSpinner from 'components/common/ButtonWithSpinner';
import type { IAddDocumentFormProps } from 'components/CreateTransactionWizard/types';
import InputFieldsGenerator from 'components/InputFieldsGenerator';
import { useYupForm } from 'hooks/useYupForm';
import React, { useMemo } from 'react';
import { useDispatch } from 'react-redux';
import TransactionWizardAction from 'redux/transaction-wizard/transaction-wizard.action';
import type { TransactionWizardArrayElement } from 'redux/transaction-wizard/types';
import { DocumentSubType } from 'types/file';
import { INPUT_TYPE } from 'types/input';
import type { InputProps } from 'types/profile';
import { v4 as uuidv4 } from 'uuid';
import type * as Yup from 'yup';

import type { AddDocumentsFormikValues } from './types';
import { AddDocumentFormValidationSchema } from './validationSchema';

type FormValues = Yup.InferType<typeof AddDocumentFormValidationSchema>;

const AddDocumentForm: React.FC<IAddDocumentFormProps> = ({ setShowAddForm, editData }) => {
  const isEditing = !!editData;
  const dispatch = useDispatch();
  const formFields: InputProps[] = useMemo(
    () => [
      {
        name: 'description',
        placeholder: 'Document Description',
      },
      {
        name: 'notes',
        placeholder: 'Notes',
        type: INPUT_TYPE.TEXT_AREA,
      },
      {
        name: 'files',
        type: INPUT_TYPE.FILE,
        inputSettings: {
          accept: 'image/*, .pdf',
          multiple: false,
          maxCount: 1,
          singleFileOnly: true,
        },
      },
    ],
    [],
  );

  const initialValues: AddDocumentsFormikValues = {
    description: editData?.details.description || '',
    notes: editData?.details.notes || '',
    files: editData?.files || [],
  };

  const dispatchEditingDocData = (inputs: TransactionWizardArrayElement<'step3', 'reduxDocuments'>) => {
    dispatch(
      TransactionWizardAction.editStepElement('step3', {
        ...inputs,
        isEditing: false,
      }),
    );
  };

  const onSubmit = (values: FormValues) => {
    const newDocument: Omit<TransactionWizardArrayElement<'step3', 'reduxDocuments'>, 'tempId'> = {
      details: { description: values.description, notes: values.notes },
      files: values.files,
      subType: DocumentSubType.COMMON,
    };

    if (isEditing) {
      dispatchEditingDocData({
        ...newDocument,
        tempId: editData.tempId,
      });
    } else {
      setShowAddForm(false);
      dispatch(
        TransactionWizardAction.addStepElement('step3', {
          ...newDocument,
          tempId: uuidv4(),
        }),
      );
    }
  };

  const { ReactHookForm } = useYupForm({
    defaultValues: initialValues,
    schema: AddDocumentFormValidationSchema,
  });

  return (
    <div className='bg-primary-100 mb-4 rounded-xl p-4'>
      <ReactHookForm className='gx-form-row0' onSubmit={onSubmit}>
        <InputFieldsGenerator formFields={formFields} />
        <Row>
          <Col flex='auto' className='ml-4 mt-3'>
            <ButtonWithSpinner
              spinnerColor='#038fde'
              bgColor='transparent'
              buttonType='ghost'
              htmlType='submit'
              className='!text-primary !border-primary !border'>
              {isEditing ? 'Save' : 'Add'}
            </ButtonWithSpinner>
            <ButtonWithSpinner
              onClick={() => {
                if (!isEditing) setShowAddForm(false);
                else {
                  dispatchEditingDocData(editData);
                }
              }}
              buttonType='text'
              className='!text-red'>
              {isEditing ? 'Cancel' : 'Close'}
            </ButtonWithSpinner>
          </Col>
        </Row>
      </ReactHookForm>
    </div>
  );
};

export default AddDocumentForm;
