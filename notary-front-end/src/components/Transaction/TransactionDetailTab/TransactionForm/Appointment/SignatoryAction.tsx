import { Col, Row } from 'antd';
import ButtonWithSpinner from 'components/common/ButtonWithSpinner';
import InputFieldsGenerator from 'components/InputFieldsGenerator';
import type { InputProps } from 'components/InputFieldsGenerator/types';
import { useYupForm } from 'hooks/useYupForm';
import type { ReactNode } from 'react';
import React from 'react';
import type { ICommonCallbackPayload } from 'types/common';
import type { IMinimalSignatoryInputProps } from 'types/transaction';
import * as Yup from 'yup';

const SignatoryAction: React.FC<{
  lockedEmail: string;
  addSignatory: (value: IMinimalSignatoryInputProps, callbacks: ICommonCallbackPayload) => Promise<string>;
  showAddForm: boolean;
  setShowAddForm: React.Dispatch<React.SetStateAction<boolean>>;
  children: ReactNode;
  searchResultSection: JSX.Element;
  onDone: (email: string) => Promise<void>;
}> = ({ lockedEmail, addSignatory, children, showAddForm, setShowAddForm, searchResultSection, onDone }) => {
  const [createNewSigLoading, setCreateNewSigLoading] = React.useState(false);

  const signatorySchema = React.useMemo(
    () =>
      Yup.object({
        firstName: Yup.string().required('Required'),
        lastName: Yup.string().required('Required'),
        email: Yup.string().email('Wrong email format').required('Required'),
        phone: Yup.string().validatePhoneNumber('Wrong phone format').required('Required'),
      }),
    [],
  );

  const formFields: InputProps[] = React.useMemo(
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

  const initialValues = {
    firstName: '',
    lastName: '',
    email: lockedEmail || '',
    phone: '',
  };

  const { methods, ReactHookForm } = useYupForm({
    schema: signatorySchema,
    defaultValues: initialValues,
    enableReinitialize: true,
  });

  const onSubmit = async (value: Yup.InferType<typeof signatorySchema>) => {
    const callbackOnSuccess = () => {
      methods.reset();
    };

    const callbackOnFinally = () => {
      setCreateNewSigLoading(false);
    };

    if (value) {
      setCreateNewSigLoading(true);
      await addSignatory(value, {
        callbackOnSuccess,
        callbackOnFinally,
      });
      await onDone(value.email);
      setCreateNewSigLoading(false);
    }
  };

  return (
    <div>
      <div className='add-signatory-button-wrapper my-4 overflow-hidden rounded-md'>
        {showAddForm && (
          <ReactHookForm onSubmit={onSubmit}>
            <InputFieldsGenerator formFields={formFields} />
            <Row>
              <Col flex='auto' className='ml-4 mt-1'>
                <ButtonWithSpinner
                  spinnerColor='#038fde'
                  width='auto'
                  height='32px'
                  isLoading={createNewSigLoading}
                  buttonType='ghost'
                  className='!text-primary !border-primary !border'
                  bgColor='transparent'
                  color='#038fde'
                  style={{
                    marginRight: '0',
                  }}
                  onClick={(e) => {
                    e.preventDefault();
                    methods.handleSubmit(onSubmit)(e);
                  }}
                  htmlType='submit'>
                  Add And Select
                </ButtonWithSpinner>
                <ButtonWithSpinner
                  className='hover:opacity-70'
                  width='80px'
                  height='32px'
                  buttonType='text'
                  color='red'
                  onClick={() => {
                    methods.reset();
                    setShowAddForm(false);
                  }}>
                  Cancel
                </ButtonWithSpinner>
              </Col>
            </Row>
          </ReactHookForm>
        )}
      </div>
      {searchResultSection}
      <div className='signatory_list' style={{ maxHeight: '40vh', overflowY: 'auto' }}>
        {children}
      </div>
    </div>
  );
};

export default React.memo(SignatoryAction);
