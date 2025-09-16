import type { DataFieldProps } from 'components/InputFieldsGenerator/types';
import { ERRORS } from 'constants/notify';
import { useInfiniteGetCompanyLocation } from 'hooks/apollo/queries/Transactions/useGetCompanyLocation';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import isFunction from 'lodash/isFunction';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import AuthService from 'services/api/auth.service';
import type { GeneralFunction } from 'types/common';
import { INPUT_TYPE, LABEL_TYPE } from 'types/input';
import { LocationRole } from 'types/location';
import type { InputProps } from 'types/profile';
import type { IUser } from 'types/user';
import { CompanyRoleEnum, RoleEnum } from 'types/user';
import { defaultNotification, formatPhoneNumber } from 'utils';
import * as Yup from 'yup';

import UserFormGeneralInformation from '../../UserForm/FromClientView/UserFormGeneralInformation';
import UserFormLocationAssign from '../../UserForm/FromClientView/UserFormLocationAssign';

// interface IUseFormPropsByRoles {
//   onNext?: GeneralFunction;
//   onPrevious?: GeneralFunction;
//   onSubmit?: GeneralFunction;
//   currentStep: number;
//   loading?: boolean;
//   schema?: any;
//   initialValues: Record<string, any>;
//   originSchema?: any;
//   submitLoading: boolean;
//   error?: string;
//   formComponentsBySteps: { component: ReactElement }[];
//   inputValues: Record<string, string>;
//   locations?: ILocation[];
// }

interface IInputValues extends Record<string, any> {
  email: string;
  firstName: string;
  lastName: string;
  isAdmin: boolean;
  contact?: string;
}

type UseUserFormPropsByLocationAdminParam =
  | Partial<{
      customSubmit: GeneralFunction;
      formInitialValues: Array<Record<string, any>>;
      callbackOnSuccess: GeneralFunction;
      user: IUser;
      extraInputValues: Record<string, any>;
    }>
  | undefined;

const defaultInputValues = { email: '', firstName: '', lastName: '', isAdmin: false, contact: '' };

export const useUserFormPropsByLocationAdmin = ({
  customSubmit,
  formInitialValues,
  callbackOnSuccess,
  user,
  extraInputValues,
}: UseUserFormPropsByLocationAdminParam = {}) => {
  // const { id: userId } = useCurrentLoggedInUser();
  const { id: currentUserId, companyRole: currentUserCompanyRole } = useCurrentLoggedInUser();
  const isSetSuperAdminAllowed = user?.id !== currentUserId && currentUserCompanyRole === CompanyRoleEnum.ADMIN;

  const [currentFormStep, setCurrentFormStep] = useState(0);
  const [error, setError] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);
  const [inputValues, setInputValues] = useState<IInputValues>(defaultInputValues);

  const [isNewUserAdmin, setIsNewUserAdmin] = useState(false);
  // this state is to save the list of selected locations in case findLocation query is changed
  // so that the column of selected locations is kept intact
  // due to it checking from the locations found from findLocations query
  const [selectedLocationsByInputValues, setSelectedLocationsByInputValues] = useState<Record<string, any>>({});
  const selectedLocations = useMemo(
    () => Object.values(selectedLocationsByInputValues),
    [selectedLocationsByInputValues],
  );

  const {
    data: locations,
    loading,
    firstLoading,
    fetchNextPageData,
    fetchByQuery,
  } = useInfiniteGetCompanyLocation({
    queryProps: {
      skip: currentUserCompanyRole !== CompanyRoleEnum.ADMIN,
    },
  });

  useEffect(() => {
    const locationsByInputValuesTemp =
      Object.keys({ ...inputValues, ...(extraInputValues || {}) }).reduce(
        (acc, inputKey) => {
          const locationWithInputKeyAsId = locations.find((l) => l.id === inputKey);
          if (locationWithInputKeyAsId) {
            acc[locationWithInputKeyAsId.id] = locationWithInputKeyAsId;
          }
          return acc;
        },
        {} as Record<string, IUser>,
      ) || {};

    setSelectedLocationsByInputValues((c) => ({ ...locationsByInputValuesTemp, ...c }));
  }, [inputValues, locations, extraInputValues]);

  // const { data: userData, loading: userLoading } = useQuery<{ findOneUserEntity: IUser }>(GET_USER_SERVICE_TYPE_AND_LOCATIONS, {
  //   variables: { id: userId },
  //   fetchPolicy: 'network-only',
  // });

  // const loading = userLoading;

  const { locationInitialValues }: { locationInitialValues: Record<string, any> } = useMemo(() => {
    const tempLocationInitialVallues: Record<string, any> = {};
    // locations?.forEach((location) => {
    //   tempLocationInitialVallues[location.id || ''] = undefined;
    // });
    return { locationInitialValues: tempLocationInitialVallues };
  }, [locations]);

  useEffect(() => {
    setInputValues((c) => ({ ...c, ...locationInitialValues }));
  }, [locationInitialValues]);

  const initialValues = useMemo(() => {
    if (formInitialValues) {
      return formInitialValues;
    }
    return {
      firstName: '',
      lastName: '',
      email: '',
      contact: '',
      isAdmin: false,
    };
  }, [formInitialValues]);

  const basicFormInputProps: InputProps[] = useMemo(() => {
    const isAdminFormProp = isSetSuperAdminAllowed
      ? [
          {
            name: 'isAdmin',
            label: 'Company Super Admin',
            type: INPUT_TYPE.SWITCH,
            labelType: LABEL_TYPE.right,
            onChange: (v: boolean) => {
              setIsNewUserAdmin(v);
            },
          },
        ]
      : [];
    return [
      {
        name: 'lastName',
        label: 'Last Name',
        sideFields: [
          {
            name: 'firstName',
            label: 'First Name',
            size: 12,
          },
        ],
      },
      {
        name: 'email',
        label: 'Email',
        defaultValue: user?.email,
        disabled: !!user,
        sideFields: [
          {
            name: 'contact',
            label: 'Phone Number',
            size: 12,
            placeholder: 'Phone number...',
            inputSettings: { isPhoneNumber: true },
          },
        ],
      },
      ...isAdminFormProp,
    ];
  }, [isSetSuperAdminAllowed]);

  const basicFormDataFieldProps: DataFieldProps[] = useMemo(
    () => [
      {
        label: 'Last Name',
        value: user?.lastName,
        sideFields: [
          {
            label: 'First Name',
            value: user?.firstName,
            size: 12,
          },
        ],
      },
      {
        label: 'Email',
        value: user?.email,
        sideFields: [
          {
            label: 'Phone Number',
            value: formatPhoneNumber(user?.contacts?.[0]?.number),
            size: 12,
          },
        ],
      },
    ],
    [isSetSuperAdminAllowed],
  );

  const formComponentsBySteps = useMemo(() => {
    const manageLocationComponentProps = !isNewUserAdmin
      ? [
          {
            component: (
              <UserFormLocationAssign
                onRightColumnSearch={fetchByQuery}
                locations={locations}
                setInputValues={setInputValues}
                inputValues={inputValues}
                user={user}
                selectedLocations={selectedLocations}
                fetchMoreLocations={fetchNextPageData}
              />
            ),
          },
        ]
      : [];
    return [
      { component: <UserFormGeneralInformation inputProps={basicFormInputProps} /> },
      ...manageLocationComponentProps,
    ];
  }, [locations, basicFormInputProps, inputValues, isNewUserAdmin, selectedLocations]);

  const userFormSchema = useMemo(() => {
    const createNewClientByClientAdminSchema: Record<string, any> = {
      // serviceTypes: Yup.array().min(1, 'Need at least 1 service type').required('Required'),
      email: Yup.string().email('Wrong email format').required('Required'),
      firstName: Yup.string().required('Required'),
      lastName: Yup.string().required('Required'),
      contact: Yup.string().validatePhoneNumber('Wrong format', false),
    };
    return createNewClientByClientAdminSchema;
  }, []);

  const onNext = useCallback(
    (v?: Record<string, string>) => {
      if (v) {
        setInputValues((c) => ({ ...c, ...v }));
      }
      if (currentFormStep < formComponentsBySteps.length - 1) setCurrentFormStep((c) => c + 1);
    },
    [currentFormStep],
  );

  const onPrevious = useCallback(() => {
    if (currentFormStep > 0) setCurrentFormStep((c) => c - 1);
  }, [currentFormStep]);

  const onSubmit = (values: Record<string, string>, resetForm?: GeneralFunction) => {
    setSubmitLoading(true);
    if (customSubmit) {
      customSubmit({
        ...values,
        email: values.email.toLowerCase(),
      });
      return;
    }
    const {
      isAdmin,
      firstName,
      email,
      lastName,
      contact,
      // phone,
      ...rest
    } = { ...inputValues, ...values };

    const usersLocations = Object.entries(rest).map(([id, loc]) => ({
      location: id,
      clientPermission: loc !== LocationRole.NONE,
      manageUsersPermission: loc === LocationRole.LOCATION_ADMIN,
      manageLocationsPermission: isAdmin,
    }));

    const submitValues = {
      firstName,
      lastName,
      email: email.toLowerCase(),
      contact,
      companyRole: isAdmin || isNewUserAdmin ? CompanyRoleEnum.ADMIN : CompanyRoleEnum.REGULAR,
      role: RoleEnum.CLIENT,
      usersLocations: usersLocations.length > 0 ? usersLocations : undefined,
    };

    AuthService.inviteUser(submitValues)
      .then(() => {
        if (callbackOnSuccess) callbackOnSuccess();
        if (isFunction(resetForm)) resetForm();
        setCurrentFormStep(0);
        setInputValues(defaultInputValues);
        setIsNewUserAdmin(false);
      })
      .catch((err: Error) => {
        setError(err.message);
        let displayError = '';
        if (err.message.includes('is already in use')) {
          displayError = 'Email has already been used!';
        } else if (err.message.includes('usersLocations required')) {
          displayError = 'Need User Location!';
        } else {
          displayError = ERRORS.DEFAULT_MUTATION_ERROR;
        }
        defaultNotification({
          failure: displayError,
        });
      })
      .finally(() => {
        setSubmitLoading(false);
      });
  };

  return {
    onNext: currentFormStep < formComponentsBySteps.length - 1 && !!locations?.length ? onNext : undefined,
    onPrevious: currentFormStep > 0 ? onPrevious : undefined,
    onSubmit,
    currentStep: currentFormStep,
    submitLoading,
    schema: Yup.object(userFormSchema),
    initialValues,
    originSchema: userFormSchema,
    error,
    formComponentsBySteps,
    inputValues,
    locations,
    loading,
    generalInformationFormProps: basicFormInputProps,
    fetchNextPageData,
    fetchByQuery,
    selectedLocations,
    firstLoading,
    generalInformationDataFieldProps: basicFormDataFieldProps,
  };
};
