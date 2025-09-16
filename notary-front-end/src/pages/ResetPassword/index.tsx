import AuthPageContainer from 'components/common/AuthPageContainer';
import ROUTES from 'constants/route';
import { useQueryParams } from 'hooks/useQueryParams';
import get from 'lodash/get';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { useHistory } from 'react-router';
import { AuthAction } from 'redux/actions';
import { TokenType } from 'types/user';

import { ResetPasswordFormContent } from './components';
import ResetNewPassword from './components/ResetNewPassword';

const ResetPassword: React.FC = () => {
  const history = useHistory();
  const [user, setUser] = useState('');

  const dispatch = useDispatch();
  const { t } = useTranslation();
  const queryParams = useQueryParams();

  const token = queryParams.get('token');

  React.useEffect(() => {
    if (!token) {
      // history.replace(ROUTES.TOKEN_EXPIRED);
    } else {
      dispatch(
        AuthAction.verifyToken(token, TokenType.RESET_PASSWORD, (error, data) => {
          if (error) {
            history.replace(ROUTES.TOKEN_EXPIRED);
          } else if (typeof data === 'string') {
            setUser(data);
          } else if (typeof data === 'object') {
            const email = get(data, 'email', '');
            setUser(email);
          }
        }),
      );
    }
  }, [token, dispatch]);

  return (
    <AuthPageContainer
      header={{
        title: t('app.userAuth.forgotPassword'),
        content: t('app.userAuth.forgotPasswordHeaderMessage'),
      }}>
      {token && user && <ResetNewPassword email={user} />}
      {!token && <ResetPasswordFormContent />}
    </AuthPageContainer>
  );
};

export default React.memo(ResetPassword);
