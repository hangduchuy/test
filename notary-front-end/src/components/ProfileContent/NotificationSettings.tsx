import { useMutation } from '@apollo/client';
import type { ICheckboxPropsInCheckboxGroup } from 'components/common/Input/new/types';
import InputFieldsGenerator from 'components/InputFieldsGenerator';
import type { InputProps } from 'components/InputFieldsGenerator/types';
import { ERRORS } from 'constants/notify';
import React, { useEffect, useMemo, useState } from 'react';
import { UPDATE_USER } from 'services/graphql/mutations/users';
import { INPUT_TYPE, LABEL_TYPE } from 'types/input';
import type { ITabProps } from 'types/profile';
import type { EmailDisableType } from 'types/user';
import { defaultNotification } from 'utils';

import UpdateProfileFormTemplate from './UpdateProfileFormTemplate';

interface ISubmitValue {
  notificationGroup: EmailDisableType;
}

const NotificationSettings: React.FC<ITabProps> = ({ user, btnContainerQuerySelector, refetchUserData }) => {
  const [disableAllState, setDisableAllState] = useState<boolean | undefined>(undefined);
  const emailDisable = useMemo(() => user.emailDisable, [user]);

  useEffect(() => {
    if (user && user.emailDisable?.all !== undefined && disableAllState === undefined)
      {setDisableAllState(user.emailDisable.all);}
  }, [user]);
  const onToggleDisableAllNotification = () => {
    setDisableAllState((c) => !c);
  };

  const [updateUser, { loading }] = useMutation(UPDATE_USER);

  const callUpdateUser = async (v: ISubmitValue) => {
    try {
      // for better UI/UX, the toggle is for "activate" the notifications when switched on
      // B.E receives "true" value as "disable notification" => need to revert the value here
      const submitValues = v.notificationGroup
        ? Object.entries(v.notificationGroup).reduce((acc, [key, value]) => {
            acc[key] = !value;
            return acc;
          }, {} as Record<string, boolean>)
        : {};

      await updateUser({
        variables: {
          filter: {
            id: user.id,
          },
          updatedDoc: {
            emailDisable: {
              ...submitValues,
              all: disableAllState,
            },
          },
        },
      });
      defaultNotification({ success: 'Update user successfully!' });
      refetchUserData?.();
    } catch (err) {
      defaultNotification({ failure: ERRORS.DEFAULT_MUTATION_ERROR });
    }
  };

  const allFutureNotificationField: InputProps[] = useMemo(
    () => [
      {
        name: 'allNotifications',
        label: 'Disable all email notifications (future ones included)',
        type: INPUT_TYPE.CHECKBOX,
        labelType: LABEL_TYPE.right,
        onChange: onToggleDisableAllNotification,
        value: disableAllState,
      },
    ],
    [disableAllState],
  );

  const onSubmit = (v: ISubmitValue) => {
    callUpdateUser(v);
  };

  const checkboxProps: ICheckboxPropsInCheckboxGroup[] = useMemo(
    () => [
      {
        name: 'profile',
        label: 'Profile',
        disabled: disableAllState,
        value: disableAllState ? false : !emailDisable?.profile,
      },
      {
        name: 'transaction',
        label: 'Transaction',
        disabled: disableAllState,
        value: disableAllState ? false : !emailDisable?.transaction,
      },
      {
        name: 'appointment',
        label: 'Appointment',
        disabled: disableAllState,
        value: disableAllState ? false : !emailDisable?.appointment,
      },
      {
        name: 'assignment',
        label: 'Assignment',
        disabled: disableAllState,
        value: disableAllState ? false : !emailDisable?.assignment,
      },
      {
        name: 'payment',
        label: 'Payment',
        disabled: disableAllState,
        value: disableAllState ? false : !emailDisable?.payment,
      },
      {
        name: 'invoice',
        label: 'Invoice',
        disabled: disableAllState,
        value: disableAllState ? false : !emailDisable?.invoice,
      },
    ],
    [disableAllState, emailDisable],
  );
  return (
    <div>
      <div style={{ padding: '0 16px', marginBottom: 10 }}>
        <InputFieldsGenerator formFields={allFutureNotificationField} />
      </div>
      <UpdateProfileFormTemplate
        loading={loading}
        onSubmit={onSubmit}
        btnContainerQuerySelector={btnContainerQuerySelector}
        initialFields={[
          {
            name: 'notificationGroup',
            label: 'Receive Notifications Related To',
            type: INPUT_TYPE.CHECKBOX_GROUP,
            checkboxGroupProps: checkboxProps,
            disabled: disableAllState,
            inputSettings: {
              useSwitch: true,
            },
          },
        ]}
      />
      {/* <Formik enableReinitialize initialValues={formInitValues} onSubmit={onSubmit}>
        <Form className='gx-form-row0'>
          <InputComponent
            style={{ padding: '0 16px', marginTop: 10 }}
            name='fileGroup'
            label='Receive Notifications Related To'
            labelStyle={{ fontWeight: 500, marginBottom: 15 }}
            labelType={LABEL_TYPE.above}
            type={INPUT_TYPE.CHECKBOX_GROUP}
            checkboxGroupProps={checkboxProps}
          />
        </Form>
      </Formik> */}
    </div>
  );
};

export default NotificationSettings;
