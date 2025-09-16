import ButtonWithSpinner from 'components/common/ButtonWithSpinner';
import { InputComponent } from 'components/common/Input';
import ErrorContainer from 'components/ErrorContainer';
import ROUTES from 'constants/route';
import { useYupForm } from 'hooks/useYupForm';
import { ActionButtonContainer } from 'pages/SignIn/components/styled';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { Link, useHistory } from 'react-router-dom';
import type { RootState } from 'redux/types';
import AuthService from 'services/api/auth.service';
import { INPUT_TYPE } from 'types/input';
import * as Yup from 'yup';

const ResetPasswordSchema = Yup.object({
  email: Yup.string().email('Invalid Email').required('Required').default(''),
});

const ResetPasswordFormContent: React.FC = () => {
  const { t } = useTranslation();

  const { accessToken } = useSelector<RootState, RootState['auth']>(({ auth }) => auth);
  const [isResetSuccess, setResetState] = useState(false);
  const history = useHistory();
  const [isLoading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (accessToken) {
      history.push('/');
    }
  }, [accessToken, history]);

  const onFinish = async (values: Yup.InferType<typeof ResetPasswordSchema>) => {
    setLoading(true);

    try {
      await AuthService.resetPassword({ email: values.email });
      setResetState(true);
    } catch (err) {
      setError('Can not find user with provided email');
      console.log('er', err);
    }

    setLoading(false);
  };

  const { ReactHookForm } = useYupForm({
    schema: ResetPasswordSchema,
  });

  return (
    <>
      <div className='gx-app-login-content'>
        {isResetSuccess ? (
          <div>
            {t('resetPasswordSuccess.title')}
            <ActionButtonContainer $marginTop='10px'>
              <Link to={ROUTES.SIGN_IN}>{t('app.userAuth.goBack')}</Link>
            </ActionButtonContainer>
          </div>
        ) : (
          <>
            <ReactHookForm onSubmit={onFinish} className='gx-signin-form gx-form-row0'>
              <InputComponent
                type={INPUT_TYPE.EMAIL}
                name={INPUT_TYPE.EMAIL}
                label='Email'
                placeholder='Email'
                style={{ width: '100%' }}
              />
              {error && (
                <ErrorContainer>
                  <>{error}</>
                </ErrorContainer>
              )}
              <ActionButtonContainer $marginTop='0'>
                <ButtonWithSpinner width='130px' isLoading={isLoading} className='gx-mb-0' htmlType='submit'>
                  {t('app.userAuth.resetPassword')}
                </ButtonWithSpinner>
                <Link to={ROUTES.SIGN_IN}>{t('app.userAuth.goBack')}</Link>
              </ActionButtonContainer>
              {/* <div className='gx-flex-row gx-justify-content-between'>
                  <span>or connect with</span>
                  <ul className='gx-social-link'>
                    <li>
                      <GoogleOutlined onClick={() => {}} />
                    </li>
                    <li>
                      <FacebookOutlined onClick={() => {}} />
                    </li>
                    <li>
                      <GithubOutlined onClick={() => {}} />
                    </li>
                    <li>
                      <TwitterOutlined onClick={() => {}} />
                    </li>
                  </ul>
                </div>
                <span className='gx-text-light gx-fs-sm'>
                  {' '}
                  demo user email: &apos;demo@example.com&apos; and password: &apos;demo#123&apos;
                </span> */}
            </ReactHookForm>
          </>
        )}
      </div>
    </>
  );
};

export default ResetPasswordFormContent;
