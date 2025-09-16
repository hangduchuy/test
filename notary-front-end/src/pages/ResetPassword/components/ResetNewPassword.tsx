import { useMutation } from '@apollo/client';
import { Button } from 'antd';
import CircularProgress from 'components/CircularProgress';
import { InputComponent } from 'components/common/Input';
import ErrorContainer from 'components/ErrorContainer';
import { useYupForm } from 'hooks/useYupForm';
import get from 'lodash/get';
import { ActionButtonContainer } from 'pages/SignIn/components/styled';
import React, { useEffect, useState } from 'react';
import SweetAlert from 'react-bootstrap-sweetalert';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { useHistory } from 'react-router-dom';
import type { RootState } from 'redux/types';
import { UPDATE_USER } from 'services/graphql/mutations/users';
import { INPUT_TYPE, LABEL_TYPE } from 'types/input';
import { getErrorMessage } from 'utils';
import * as Yup from 'yup';

const ResetPasswordSchema = Yup.object({
  password: Yup.string().min(6).required('Required').default(''),
  rePassword: Yup.string()
    .min(6)
    .required('Required')
    .oneOf([Yup.ref('password')], 'Password mismatch')
    .default(''),
});

const ResetNewPassword: React.FC<{ email: string }> = ({ email }) => {
  const [updateUser, { loading }] = useMutation(UPDATE_USER);
  const { accessToken, expires } = useSelector<RootState, RootState['auth']>(({ auth }) => auth);
  const [error, setError] = useState('');
  const [isResetSuccess, setResetState] = useState(false);
  const history = useHistory();
  const { t } = useTranslation();

  useEffect(() => {
    if (accessToken && expires > Date.now()) {
      history.push('/');
    }
  }, [accessToken, expires]);

  const onConfirmSuccess = () => {
    history.push('/signin');
  };

  const onFinish = async ({ password }: Yup.InferType<typeof ResetPasswordSchema>) => {
    try {
      const data = await updateUser({
        variables: {
          filter: {
            email,
          },
          updatedDoc: {
            password,
          },
        },
      });

      if (data) {
        setResetState(true);
      }
    } catch (err) {
      setError(getErrorMessage(err) || 'Unknown error');
    }
  };

  const { ReactHookForm } = useYupForm({
    schema: ResetPasswordSchema,
  });

  return (
    <>
      <div className='gx-app-login-content'>
        <ReactHookForm className='gx-signin-form gx-form-row0' onSubmit={onFinish}>
          <InputComponent type={INPUT_TYPE.PASSWORD} name='password' label='Password' labelType={LABEL_TYPE.above} />
          <InputComponent
            type={INPUT_TYPE.PASSWORD}
            name='rePassword'
            label='Confirm password'
            labelType={LABEL_TYPE.above}
          />
          <ActionButtonContainer $marginTop='0'>
            <Button type='primary' className='gx-mb-0' htmlType='submit'>
              {t('app.userAuth.resetPassword')}
            </Button>
          </ActionButtonContainer>
        </ReactHookForm>
        <ErrorContainer>{get(error, 'message', '')}</ErrorContainer>
      </div>
      <SweetAlert
        show={isResetSuccess}
        success
        title={t('resetPasswordSuccessModal.title')}
        onConfirm={onConfirmSuccess}>
        {t('createAccountSuccess.content')}
      </SweetAlert>
      {loading ? (
        <div className='gx-loader-view'>
          <CircularProgress />
        </div>
      ) : null}
    </>
  );
};

export default ResetNewPassword;
