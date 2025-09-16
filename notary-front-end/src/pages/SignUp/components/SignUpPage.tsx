import { Button } from 'antd';
import CircularProgress from 'components/CircularProgress/index';
import { InputComponent } from 'components/common/Input';
import { ERRORS } from 'constants/notify';
import ROUTES from 'constants/route';
import { useYupForm } from 'hooks/useYupForm';
import { ActionButtonContainer, OrTextContainerStyled } from 'pages/SignIn/components/styled';
import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { Link, Redirect, useHistory } from 'react-router-dom';
import { AuthAction } from 'redux/actions';
import type { RootState } from 'redux/types';
import type { ICommonBothTypeInputProps } from 'types/input';
import { INPUT_TYPE, LABEL_TYPE } from 'types/input';
import type { UserSignupPayload } from 'types/user';
import { RoleEnum, UserStatusEnum } from 'types/user';
import { defaultNotification } from 'utils';
import * as Yup from 'yup';

const signUpFields = [
  { type: INPUT_TYPE.TEXT, name: 'email', label: 'Email' },
  { type: INPUT_TYPE.TEXT, name: 'firstName', label: 'First Name' },
  { type: INPUT_TYPE.TEXT, name: 'lastName', label: 'Last Name' },
  { type: INPUT_TYPE.PASSWORD, name: 'password', label: 'Password' },
  { type: INPUT_TYPE.PASSWORD, name: 'reEnterPassword', label: 'Re-enter password' },
];

const SignUpSchema = Yup.object({
  email: Yup.string().required('Required').default(''),
  firstName: Yup.string().required('Required').default(''),
  lastName: Yup.string().required('Required').default(''),
  password: Yup.string().required('Required').min(6, 'Password is too short - should be 6 chars minimum.'),
  reEnterPassword: Yup.string()
    .required('Required')
    .oneOf([Yup.ref('password'), ''], 'Passwords must match')
    .default(''),
});

const SignUpPage: React.FC = () => {
  const { t } = useTranslation();

  const dispatch = useDispatch();
  const history = useHistory();
  const { accessToken, expires } = useSelector<RootState, RootState['auth']>(({ auth }) => auth);
  const [isLoading, setLoading] = React.useState<boolean>(false);

  useEffect(() => {
    if (accessToken && expires > Date.now()) {
      history.push('/');
    }
  }, [accessToken, expires]);

  const onFinish = async ({ email, firstName, lastName, password }: UserSignupPayload) => {
    try {
      if (!email) return;
      setLoading(true);

      // Only Signatory can sign up account by themself
      const submitValues = {
        email: email.toLowerCase(),
        firstName,
        lastName,
        password,
        role: RoleEnum.SIGNATORY,
      };

      dispatch(
        AuthAction.userSignUp({
          ...submitValues,
          callback: {
            callbackOnFailure: (err) => {
              setLoading(false);
              let displayError = '';
              if (err?.includes('is already in use')) {
                displayError = 'Email has already been used!';
              } else {
                displayError = ERRORS.DEFAULT_MUTATION_ERROR;
              }
              defaultNotification({
                failure: displayError,
              });
            },
            callbackOnSuccess: () => {
              setLoading(false);
              defaultNotification({
                success: 'Sign up successfully! Log in to continue.',
              });
              history.push('/');
            },
          },
        }),
      );
    } catch (err) {
      setLoading(false);
      defaultNotification({ failure: 'Something went wrong! Please try again.' });
    }
  };

  const renderInput = (field: ICommonBothTypeInputProps) => (
    <InputComponent
      key={field.name}
      label={field.label}
      type={field.type}
      name={field.name}
      labelType={LABEL_TYPE.above}
    />
  );

  const { ReactHookForm } = useYupForm({
    schema: SignUpSchema,
  });

  return (
    <>
      <div className='gx-app-login-content'>
        <ReactHookForm onSubmit={onFinish} className='gx-signin-form gx-form-row0'>
          {signUpFields.map((field) => renderInput(field))}
          <ActionButtonContainer $marginTop='25px'>
            <Button type='primary' loading={isLoading} className='gx-mb-0' htmlType='submit'>
              {t('app.userAuth.signUp')}
            </Button>
            <OrTextContainerStyled>{t('app.userAuth.or')}</OrTextContainerStyled>
            <Link to={ROUTES.SIGN_IN}>{t('app.userAuth.signIn')}</Link>
          </ActionButtonContainer>
        </ReactHookForm>
      </div>
      {isLoading && (
        <div className='gx-loader-view'>
          <CircularProgress />
        </div>
      )}
    </>
  );
};

export default SignUpPage;
