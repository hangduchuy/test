/* eslint-disable no-alert */
import { useMutation } from '@apollo/client';
import { notification } from 'antd';
import classNames from 'classnames';
import ButtonWithSpinner from 'components/common/ButtonWithSpinner';
import Wizard from 'components/Wizard';
import { getButtonLabel, getComputedSteps } from 'components/Wizard/helpers';
import type { IFormProps } from 'components/Wizard/types';
import ROUTES from 'constants/route';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import { useQueryGetSingleUser } from 'hooks/apollo/queries/Users/useGetSingleUser';
import useWindowSize from 'hooks/useWindowSize';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { useHistory } from 'react-router';
import { AuthAction } from 'redux/actions';
import { UPDATE_USER } from 'services/graphql/mutations/users';
import { GET_SINGLE_USER } from 'services/graphql/queries/user.query';
import { UserStatusEnum } from 'types/user';

import { getUserWizardSteps } from './helpers';
import type { IUserWizardFormProps, IUserWizardStep } from './types';

const { userSignOut } = AuthAction;

const SecondaryFooterSection: React.FC<{
  handleChangingAccountClick: () => void;
}> = ({ handleChangingAccountClick }) => (
  <div className='gx-d-flex gx-justify-content-center mt-3'>
    <ButtonWithSpinner
      style={{
        lineHeight: 1,
        height: 'auto',
      }}
      bgColor='transparent'
      buttonType='text'
      color='#038fde'
      onClick={handleChangingAccountClick}>
      Want to change to another account?
    </ButtonWithSpinner>
  </div>
);

const UserWizard: React.FC = () => {
  const { isMobile } = useWindowSize();
  const [isUpdatingUser, setIsUpdatingUser] = useState(false);
  const [currentStep, setCurrentStep] = React.useState(0);

  const { email, role, status, companyRole } = useCurrentLoggedInUser();

  const { t } = useTranslation();
  const dispatch = useDispatch();

  const wizardSteps: IUserWizardStep[] = getUserWizardSteps(role, companyRole);

  const {
    loading: isGettingInformation,
    data,
    refetch,
  } = useQueryGetSingleUser({
    variables: {
      email,
    },
  });

  const [updateUser] = useMutation(UPDATE_USER, {
    refetchQueries: [
      {
        query: GET_SINGLE_USER,
        variables: {
          email,
        },
      },
    ],
  });

  const history = useHistory();
  const userInfo = data?.findOneUserEntity;
  const isDone = useRef(false);

  useEffect(() => {
    if (status === UserStatusEnum.ACTIVE) {
      isDone.current = true;
    }
  }, [status]);

  const onDone = useCallback(async () => {
    setIsUpdatingUser(true);
    isDone.current = true;
    try {
      await updateUser({
        variables: {
          filter: {
            email,
          },
          updatedDoc: {
            status: UserStatusEnum.ACTIVE,
          },
        },
      });
      setIsUpdatingUser(false);

      notification.success({
        message: 'Update profile successfully!',
        key: 'updateProfile',
        duration: 2,
      });

      history.push(ROUTES.DASHBOARD);
    } catch (err) {
      console.error(err);
      notification.error({
        message: 'Update failed! Please try again.',
        duration: 2,
        key: 'updateProfile',
      });
    }
  }, [email, history, updateUser]);

  const handleClickNext = useCallback(() => {
    if (currentStep !== wizardSteps.length - 1) {
      setCurrentStep((curr) => curr + 1);
    } else {
      onDone();
    }
  }, [currentStep, onDone, wizardSteps.length]);

  const handleClickPrevious = () => {
    setCurrentStep((curr) => curr - 1);
  };

  const type = currentStep < wizardSteps.length - 1 ? 'next' : 'done';
  const saveInfoButtonLabel = getButtonLabel(type);
  const handleChangingAccountClick = useCallback(() => {
    const label =
      t('setup.leave.warning') ||
      'It looks like you have not done your information setup. If you leave before saving, your changes will be lost.';

    const isChangingAccountConfirmed = window.confirm(label);

    if (isChangingAccountConfirmed) {
      dispatch(userSignOut());
    }
  }, [dispatch, t]);

  const computedSteps = useMemo(() => {
    const formProps: IFormProps<IUserWizardFormProps> = {
      refetch,
      onClickNext: handleClickNext,
      buttonLabel: saveInfoButtonLabel,
      nextLoading: isUpdatingUser,
      btnContainerQuerySelector: '.wizard-container .wizard-save-button',
      userInfo: userInfo!, // userInfo will not be used in getComputedSteps if it's not ready (isDataReady)
    };

    return getComputedSteps<IFormProps<IUserWizardFormProps>>(
      {
        isDataReady: !isGettingInformation && !!userInfo,
        currentStep,
        formProps,
        wizardSteps,
        titleIdPrefix: 'userProfile',
      },
      t,
    );
  }, [
    refetch,
    handleClickNext,
    saveInfoButtonLabel,
    isUpdatingUser,
    userInfo,
    isGettingInformation,
    currentStep,
    wizardSteps,
    t,
  ]);

  return (
    <div className='gx-main-content-wrapper gx-p-0 gx-h-100'>
      <div className={classNames('user-wizard', { mobile: isMobile })}>
        <div>
          <Wizard
            computedSteps={computedSteps}
            currentStep={currentStep}
            secondaryFooterSection={<SecondaryFooterSection handleChangingAccountClick={handleChangingAccountClick} />}
            defaultButtons={{
              onNext: handleClickNext,
              onPrevious: handleClickPrevious,
              disableCancel: isUpdatingUser,
            }}
            haveHeaderLogo
            title='Setting Up Your Account Information'
          />
          <div className='wizard-copyright-footer'>
            <span>Copyright Notary &copy; 2019</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserWizard;
