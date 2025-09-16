import { Row } from 'antd';
import Portal from 'components/common/Portal';
import InputFieldsGenerator from 'components/InputFieldsGenerator';
import type { InputProps } from 'components/InputFieldsGenerator/types';
import { FormActionButtonStyled } from 'components/ProfileContent/styled';
import { ERRORS } from 'constants/notify';
import { useYupForm } from 'hooks/useYupForm';
import React, { useMemo } from 'react';
import type { GeneralFunction } from 'types/common';
import { defaultNotification } from 'utils';
import * as Yup from 'yup';

interface ICommonCompanyFormProps {
  inputProps: InputProps[];
  onSave?: GeneralFunction;
  updateCompany?: GeneralFunction;
  validationObject?: Record<string, any>;
  initData?: Record<string, any>;
  btnContainerQuerySelector?: string;
  loading?: boolean;
  callbackOnSaveSuccess?: GeneralFunction;
  buttonLabel?: React.ReactNode;
}

const CommonCompanyForm: React.FC<ICommonCompanyFormProps> = ({
  inputProps,
  onSave,
  validationObject,
  btnContainerQuerySelector,
  loading,
  initData,
  updateCompany,
  callbackOnSaveSuccess,
  buttonLabel,
}) => {
  const finalBtnContainerQuerySelector =
    btnContainerQuerySelector || '.custom-tabs-content-active .gx-tab-content-header';

  const initialValues = useMemo(
    () =>
      inputProps.reduce((acc, inp) => {
        acc[inp.name] = initData?.[inp.name];
        if (inp.sideFields) {
          inp.sideFields.forEach((side) => {
            acc[side.name] = initData?.[side.name];
          });
        }
        return acc;
      }, {} as Record<string, any>),
    [inputProps, initData],
  );

  const validationSchema = useMemo(() => Yup.object(validationObject), [validationObject]);

  const onSubmit = async (v: Record<string, any>) => {
    if (onSave) {
      onSave?.(v);
      return;
    }
    if (!updateCompany) {
      return;
    }
    try {
      await updateCompany(v);
      defaultNotification({ success: 'Update company successfully!' });
      callbackOnSaveSuccess?.();
    } catch (err) {
      defaultNotification({ failure: ERRORS.DEFAULT_MUTATION_ERROR });
    }
  };

  const { ReactHookForm, methods } = useYupForm({
    defaultValues: initialValues,
    schema: validationSchema,
    enableReinitialize: true,
  });

  return (
    <ReactHookForm onSubmit={onSubmit}>
      <InputFieldsGenerator formFields={inputProps} />
      <Row justify='start' className='form-buttons-wrapper'>
        <Portal containerQuerySelector={finalBtnContainerQuerySelector}>
          <FormActionButtonStyled
            isLoading={loading}
            buttonType='primary'
            className='gx-mb-0 gx-mr-0'
            onClick={methods.handleSubmit(onSubmit)}>
            <div>{buttonLabel || 'Save'}</div>
          </FormActionButtonStyled>
        </Portal>
      </Row>
    </ReactHookForm>
  );
};

export default CommonCompanyForm;
