/* eslint-disable consistent-return */
import { useMutation } from '@apollo/client';
import { Col, notification, Row } from 'antd';
import Portal from 'components/common/Portal';
import type { InputProps } from 'components/InputFieldsGenerator/types';
import { useQueryGetServiceTypes } from 'hooks/apollo/queries/ServiceTypes/useGetServiceTypes';
import get from 'lodash/get';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router';
import { CREATE_SPECIALIZED_SERVICE_TYPE_FOR_NOTARY } from 'services/graphql/mutations/users';
import { INPUT_TYPE } from 'types/input';
import type { IDataForMutations, ITabProps } from 'types/profile';
import type { IService } from 'types/services';

import { FormActionButtonStyled } from '../styled';
import { ServiceTypeSelectStyled } from './styled';

const NotaryServiceTypes: React.FC<ITabProps> = ({
  user,
  refetchUserData,
  hideSaveButton,
  btnContainerQuerySelector,
  submitButtonLabel,
  onSubmitCallback,
  showNotificationOnSuccess = true,
  showNotificationOnFailure = true,
}) => {
  const { pathname } = useLocation();
  const { t } = useTranslation();

  const finalBtnContainerQuerySelector =
    btnContainerQuerySelector ||
    (pathname.split('/')[1] === 'setup-wizard'
      ? 'steps-content'
      : '.custom-tabs-content-active .gx-tab-content-header');

  const serviceTypeOptionSelect = (user.notaryServiceTypes || []).map((serviceType) => serviceType.id);
  const [selectedServiceType, setSelectedServiceType] = useState<string[]>(serviceTypeOptionSelect);
  const [loading, setLoading] = useState<boolean>(false);

  const [createSpecializedServiceTypeForNotary] = useMutation(CREATE_SPECIALIZED_SERVICE_TYPE_FOR_NOTARY);

  const updateServiceTypeFunction = async (value: IDataForMutations<string> | undefined) => {
    if (value) {
      await createSpecializedServiceTypeForNotary({
        variables: {
          filter: { id: user?.id },
          doc: { notaryServiceTypes: (selectedServiceType || []).map((serviceId) => ({ id: serviceId })) },
        },
      });
    }
  };

  const updateDataFunction = async (serviceTypeData: IDataForMutations<string> | undefined) => {
    try {
      await updateServiceTypeFunction(serviceTypeData);

      if (showNotificationOnSuccess) {
        notification.success({
          message: 'Update profile successfully!',
          key: 'updateProfile',
          duration: 2,
        });
      }
      if (refetchUserData) refetchUserData();
    } catch (err) {
      if (showNotificationOnFailure) {
        notification.error({
          message: 'Update failed! Please try again.',
          key: 'updateProfile',
          duration: 2,
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const getServiceTypeForMutations = (oldData: IService[] | undefined, newData: string[] | undefined) => {
    if (newData) {
      return newData.reduce(
        (acc, newD) => {
          const oldServiceTypes = oldData ? oldData.find((oldD) => oldD.id === newD) : undefined;
          if (!oldServiceTypes) {
            acc.newData.push(newD);
          } else {
            acc.updateFilter.push({ id: get(oldServiceTypes, 'id', '') });
            acc.updatedValue.push(newD);
          }
          return acc;
        },
        { updateFilter: [], updatedValue: [], newData: [], deleteFilter: [] } as IDataForMutations<string>,
      );
    }
  };

  const onSubmitForm = async () => {
    setLoading(true);
    const { notaryServiceTypes } = user;
    const serviceTypeForMutations = getServiceTypeForMutations(notaryServiceTypes, selectedServiceType);

    updateDataFunction(serviceTypeForMutations);
    onSubmitCallback?.(serviceTypeForMutations);
  };

  const { data } = useQueryGetServiceTypes();
  const serviceTypesData = data?.findServiceTypeEntity.data;

  const getSelectedServiceType = (serviceTypeId: string[]) => {
    const selectedServiceTypeTemp: string[] = [];
    if (serviceTypesData) {
      serviceTypesData.map((serviceType) => {
        if (serviceTypeId.includes(serviceType.id)) {
          selectedServiceTypeTemp.push(serviceType.id);
          return true;
        }
        return false;
      });
    }
    return selectedServiceTypeTemp;
  };

  const newUsersInputProps = () => {
    const clientOnlyFields: InputProps[] = [
      {
        type: INPUT_TYPE.SELECT,
        name: 'serviceTypes',
        label: 'Choose Specialized Service Types',
        inputSettings: { mode: 'multiple' },
        style: { marginBottom: 15, padding: 0 },
        value: selectedServiceType,
        inputOptions: serviceTypesData?.map((serviceType) => ({ value: serviceType.id, label: serviceType.name })),
        onChange: (v: string[]) => {
          setSelectedServiceType(getSelectedServiceType(v));
        },
      },
    ];
    return [...clientOnlyFields];
  };

  return (
    <>
      <div className='gx-signin-form gx-form-row0 '>
        <ServiceTypeSelectStyled formFields={newUsersInputProps()} />
      </div>
      <Row justify='end' className={hideSaveButton ? 'gx-d-none' : ''}>
        <Col span={24}>
          <Row justify='start'>
            <Portal containerQuerySelector={finalBtnContainerQuerySelector}>
              <FormActionButtonStyled
                isLoading={loading}
                buttonType='primary'
                className={`gx-mb-0 gx-mr-0 ${hideSaveButton ? 'gx-d-none' : ''}`}
                onClick={onSubmitForm}>
                {submitButtonLabel || t('userProfile.saveProfile')}
              </FormActionButtonStyled>
            </Portal>
          </Row>
        </Col>
      </Row>
    </>
  );
};

export default React.memo(NotaryServiceTypes);
