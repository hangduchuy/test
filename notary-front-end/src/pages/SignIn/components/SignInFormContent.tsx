import ButtonWithSpinner from 'components/common/ButtonWithSpinner';
import { InputComponent } from 'components/common/Input';
import ErrorContainer from 'components/ErrorContainer';
import ROUTES from 'constants/route';
import { useQueryParams } from 'hooks/useQueryParams';
import { useYupForm } from 'hooks/useYupForm';
import { t } from 'i18next';
import React, { useCallback, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useHistory } from 'react-router-dom';
import { AuthAction } from 'redux/actions';
import type { RootState } from 'redux/types';
import { INPUT_TYPE, LABEL_TYPE } from 'types/input';
import * as Yup from 'yup';

import { ActionButtonContainer, ForgotPasswordContainerStyled, OrTextContainerStyled } from './styled';

const { userSignIn } = AuthAction;

const schema = Yup.object({
  email: Yup.string().email('Invalid Email').required('Required').default(''),
  password: Yup.string().required('Required').default(''),
  rememberMe: Yup.boolean().required().default(true),
});

const SignInFormContent: React.FC = () => {
  const dispatch = useDispatch();
  const { ReactHookForm } = useYupForm({
    schema,
  });

  const { isSigningIn } = useSelector<RootState, RootState['auth']>(({ auth }) => auth);
  const [error, setError] = useState('');
  const history = useHistory();
  const queryParams = useQueryParams();

  const onError = useCallback((err: any) => {
    let newError = 'An unexpected error occurred, please try again later.';
    if (err === 'error.user_not_found') {
      newError = 'Wrong username/password';
    }
    if (err === 'error.user_disabled') {
      newError = 'User is disabled. Please contact admin!';
    }
    if (err === 'error.no_location_assigned') {
      newError =
        'You have no assigned permissions for your company.  Please contact an administrator for your to add permissions for your account.';
    }
    setError(newError);
  }, []);

  const onSuccess = () => {
    // apolloClient.writeQuery({
    //   query: GET_SINGLE_USER,
    //   variables: {
    //     id: user.id,
    //   },
    //   data: {
    //     findOneUserEntity: {
    //       __typename: 'User',
    //       ...user,
    //     },
    //   },
    // });
    // // console.log(
    // //   apolloClient.readQuery({
    // //     query: GET_SINGLE_USER,
    // //     variables: {
    // //       id: user.id,
    // //     },
    // //   }),
    // // );
    const redirect = queryParams.get('redirect');
    history.push(redirect || '/');
  };

  const onFinish = (values: Yup.InferType<typeof schema>) => {
    dispatch(
      userSignIn({
        email: values.email.toLowerCase(),
        password: values.password,
        rememberMe: values.rememberMe || true,
        callback: { callbackOnFailure: onError, callbackOnSuccess: onSuccess },
      }),
    );
  };

  return (
    <>
      <div className='gx-app-login-content'>
        <ReactHookForm className='gx-signin-form gx-form-row0' onSubmit={onFinish}>
          <InputComponent type={INPUT_TYPE.EMAIL} name={INPUT_TYPE.EMAIL} label='Email' labelType={LABEL_TYPE.above} />
          <InputComponent
            type={INPUT_TYPE.PASSWORD}
            name={INPUT_TYPE.PASSWORD}
            label='Password'
            labelType={LABEL_TYPE.above}
          />
          <ForgotPasswordContainerStyled>
            <Link to={ROUTES.RESET_PASSWORD}>Forgot password?</Link>
          </ForgotPasswordContainerStyled>

          <ActionButtonContainer $marginTop='0'>
            <ButtonWithSpinner width='80px' htmlType='submit' isLoading={isSigningIn}>
              {t('app.userAuth.signIn')}
            </ButtonWithSpinner>
            <OrTextContainerStyled>{t('app.userAuth.or')}</OrTextContainerStyled>
            <Link className='signUpBtn' to={`${ROUTES.SIGN_UP}?type=${ROUTES.SIGN_UP}`}>
              {t('app.userAuth.signUp')}
            </Link>
          </ActionButtonContainer>
        </ReactHookForm>
        {error && (
          <ErrorContainer>
            <span>{error}</span>
          </ErrorContainer>
        )}
      </div>
    </>
  );
};

export default SignInFormContent;
