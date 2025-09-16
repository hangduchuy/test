import AuthPageContainer from 'components/common/AuthPageContainer';
import ROUTES from 'constants/route';
import { useQueryParams } from 'hooks/useQueryParams';
import isEmpty from 'lodash/isEmpty';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { useHistory, useLocation } from 'react-router';
import { AuthAction } from 'redux/actions';
import { TokenType } from 'types/user';

import { SignUpFormContent, SignUpPage } from './components';

const SignUp: React.FC = () => {
  const [legit, setLegit] = useState(false);
  const history = useHistory();
  const [userData, setUserData] = useState<Record<string, any>>({});

  const dispatch = useDispatch();
  const { t } = useTranslation();
  const queryParams = useQueryParams();
  const token = queryParams.get('token');

  const queryString = useLocation().search;
  const search = new URLSearchParams(queryString);
  const type = search.get('type');

  // two types of signup:
  // 1: signup by themself (only signatory account)
  // 2: signup by clicking the following url in email (invited by other users)
  const isSignUp = type?.toLowerCase() === ROUTES.SIGN_UP;

  React.useEffect(() => {
    if (isSignUp) return;
    if (!token) {
      history.replace(ROUTES.TOKEN_EXPIRED);
    } else {
      dispatch(
        AuthAction.verifyToken(token, TokenType.REGISTER, (error, data) => {
          if (error) {
            history.replace(ROUTES.TOKEN_EXPIRED);
          } else {
            setLegit(true);
            if (data && typeof data === 'object') setUserData(data as Record<string, any>);
          }
        }),
      );
    }
  }, [token, dispatch]);

  if (!isSignUp && (!legit || isEmpty(userData))) {
    return null;
  }

  return (
    <AuthPageContainer
      header={{
        title: t('app.userAuth.signUp'),
        content: t('app.userAuth.signUpHeaderMessage'),
      }}>
      {/* <AuthFormHeader /> */}
      {isSignUp ? <SignUpPage /> : <SignUpFormContent token={token || ''} userData={userData} />}
    </AuthPageContainer>
  );
};

export default React.memo(SignUp);
