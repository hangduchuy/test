import { useMutation } from '@apollo/client';
import TabLayout from 'components/TabLayout';
import { useUserFormPropsByLocationAdmin } from 'components/User/CreateUserModal/components/hooks';
import UserFormGeneralInformation from 'components/User/UserForm/FromClientView/UserFormGeneralInformation';
import { useYupForm } from 'hooks/useYupForm';
import React from 'react';
import { UPDATE_USER } from 'services/graphql/mutations/users';
import type { IClientViewGeneralInfoValues, IContactType } from 'types/user';
import { CompanyRoleEnum, ContactNumberType } from 'types/user';
import type { ITabDetailCommonProps } from 'types/UserTable';
import { defaultNotification } from 'utils';
import * as Yup from 'yup';

const schema = Yup.object({
  // email: Yup.string().email('Wrong email format').required('Required'),
  firstName: Yup.string().required('Required'),
  lastName: Yup.string().required('Required'),
  contact: Yup.string().validatePhoneNumber('Wrong format', false).required(),
  isAdmin: Yup.boolean().required(),
});

const ClientViewGeneralInformation: React.FC<ITabDetailCommonProps> = ({ user, refetchUserData }) => {
  const { firstName, lastName, contacts, companyRole } = user;
  const [updateUser] = useMutation(UPDATE_USER);

  const { generalInformationFormProps, generalInformationDataFieldProps } = useUserFormPropsByLocationAdmin({ user });

  const isViewedUserAdmin = companyRole === CompanyRoleEnum.ADMIN;

  const callUpdateUserMutation = async (v: IClientViewGeneralInfoValues) => {
    const { contact, isAdmin, ...submitValue } = v;
    // replace only the first contact
    const newMainContact: IContactType = {
      number: contact,
      numberType: ContactNumberType.CELL,
      type: 'MAIN',
      priority: 0,
      id: user.contacts[0]?.id,
    };
    try {
      await updateUser({
        variables: {
          filter: {
            id: user.id,
          },
          updatedDoc: {
            ...submitValue,
            contactInputs: [newMainContact],
            companyRole: isAdmin ? CompanyRoleEnum.ADMIN : CompanyRoleEnum.REGULAR,
          },
        },
      });
      defaultNotification({ success: 'Update User Successfully!' });
      refetchUserData?.();
    } catch (err) {
      defaultNotification({ failure: true });
    }
  };

  const onSubmit = (v: Yup.InferType<typeof schema>) => {
    callUpdateUserMutation(v);
  };

  const { methods, ReactHookForm } = useYupForm({
    defaultValues: {
      firstName,
      lastName,
      // email,
      contact: contacts[0]?.number,
      isAdmin: companyRole === CompanyRoleEnum.ADMIN,
    },
    enableReinitialize: true,
    schema,
  });

  return (
    <ReactHookForm className='h-full' onSubmit={onSubmit}>
      <TabLayout onClick={methods.handleSubmit(onSubmit)}>
        <div className='p-6'>
          <UserFormGeneralInformation
            inputProps={isViewedUserAdmin ? undefined : generalInformationFormProps}
            dataFields={isViewedUserAdmin ? generalInformationDataFieldProps : undefined}
          />
        </div>
      </TabLayout>
    </ReactHookForm>
  );
};

export default React.memo(ClientViewGeneralInformation);
