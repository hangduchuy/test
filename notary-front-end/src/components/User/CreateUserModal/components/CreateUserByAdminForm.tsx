import CircularProgress from 'components/CircularProgress';
import ErrorContainer from 'components/ErrorContainer';
import InputFieldsGenerator from 'components/InputFieldsGenerator';
import type { InputProps } from 'components/InputFieldsGenerator/types';
import { useQueryGetServiceTypes } from 'hooks/apollo/queries/ServiceTypes/useGetServiceTypes';
import { useYupForm } from 'hooks/useYupForm';
import React, { useCallback, useMemo, useState } from 'react';
import SweetAlert from 'react-bootstrap-sweetalert';
import { useTranslation } from 'react-i18next';
import AuthService from 'services/api/auth.service';
import { INPUT_TYPE, LABEL_TYPE } from 'types/input';
import { RoleEnum } from 'types/user';
import * as Yup from 'yup';

import { ActionButtonStyled, CancelButtonStyled } from '../styled';

const createUserSchema = Yup.object({
  role: Yup.mixed<RoleEnum>().oneOf(Object.values(RoleEnum)),
  company: Yup.string()
    .default('')
    .when('role', {
      is: (val: RoleEnum) => val === RoleEnum.CLIENT,
      then: (schema) => schema.required(),
    }),
  serviceTypes: Yup.array()
    .default([])
    .when('role', {
      is: (val: RoleEnum) => val === RoleEnum.CLIENT,
      then: (schema) => schema.min(1, 'Need at least 1 service type').required('Required'),
    }),
  email: Yup.string().email('Invalid Email').required('Required'),
});

const CreateUserByAdminForm: React.FC<{ onCloseModal: any; refetchUserData: (...args: any[]) => any }> = ({
  onCloseModal,
  refetchUserData,
}) => {
  const [confirmPopUpState, setConfirmPopUpState] = useState(false);
  const [error, setError] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  const { t } = useTranslation();

  const { data, loading: serviceTypesLoading } = useQueryGetServiceTypes();
  const serviceTypesData = data?.findServiceTypeEntity.data;

  const onCreateUserSuccessPopUpConfirm = useCallback(() => {
    setError('');
    setConfirmPopUpState(false);
    onCloseModal();
  }, []);
  const [isChosenRoleClient, setChosenRoleState] = useState<boolean>();

  const newUsersInputProps: InputProps[] = useMemo(() => {
    const clientOnlyFields: InputProps[] = isChosenRoleClient
      ? [
          {
            type: INPUT_TYPE.SELECT,
            name: 'serviceTypes',
            label: 'Service Types',
            inputSettings: { mode: 'multiple' },
            inputOptions:
              serviceTypesData?.map((serviceType) => ({ value: serviceType.id, label: serviceType.name })) || undefined,
          },
          { name: 'company', label: 'Company', labelType: LABEL_TYPE.above },
        ]
      : [];
    return [
      {
        label: 'Email',
        name: 'email',
        type: INPUT_TYPE.EMAIL,
      },
      {
        label: 'Role',
        name: 'role',
        type: INPUT_TYPE.SELECT,
        onChange: (role: RoleEnum) => {
          setChosenRoleState(role === RoleEnum.CLIENT);
        },
        inputOptions: [
          { label: 'Admin', value: RoleEnum.ADMIN },
          { label: 'Notary', value: RoleEnum.NOTARY },
          { label: 'Client', value: RoleEnum.CLIENT },
        ],
      },
      ...clientOnlyFields,
    ];
  }, [isChosenRoleClient]);

  const { methods, ReactHookForm } = useYupForm({
    schema: createUserSchema,
    enableReinitialize: true,
  });

  const onSubmit = useCallback(
    (values: Yup.InferType<typeof createUserSchema>) => {
      setIsLoading(true);
      const serviceTypesConvert = values.serviceTypes?.map((s) => ({ id: s })) || undefined;

      AuthService.inviteUser({
        ...values,
        email: values.email.toLowerCase(),
        serviceTypes: serviceTypesConvert,
        company: isChosenRoleClient && values.company ? { name: values.company } : undefined,
      })
        .then(() => {
          methods.reset();
          setIsLoading(false);
          setChosenRoleState(undefined);
          if (refetchUserData) refetchUserData();
          setConfirmPopUpState(true);
        })
        .catch((err: Error) => {
          setIsLoading(false);
          setError(err.message);
        });
    },
    [isChosenRoleClient, methods.reset, refetchUserData],
  );

  return (
    <>
      {serviceTypesLoading && <CircularProgress />}
      {!serviceTypesLoading && (
        <ReactHookForm onSubmit={onSubmit} className='gx-signin-form gx-form-row0'>
          <InputFieldsGenerator formFields={newUsersInputProps} />
          <div className='pl-4'>
            <ActionButtonStyled isLoading={isLoading} className='gx-mb-0 gx-mt-2' htmlType='submit'>
              {t('appModule.inviteUser')}
            </ActionButtonStyled>
            <CancelButtonStyled type='default' className='gx-mb-0 gx-mt-2' onClick={onCloseModal}>
              {t('appModule.cancel')}
            </CancelButtonStyled>
          </div>
        </ReactHookForm>
      )}
      {error && (
        <ErrorContainer className='pl-4'>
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

export default CreateUserByAdminForm;
