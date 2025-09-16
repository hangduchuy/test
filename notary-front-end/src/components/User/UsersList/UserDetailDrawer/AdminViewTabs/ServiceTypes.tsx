import { useMutation } from '@apollo/client';
import { Col, Row } from 'antd';
import { ConfirmButton } from 'components/common/DefaultFormButton';
import { InputComponent } from 'components/common/Input';
import { ErrorMessageTextStyled } from 'components/ErrorContainer/styled';
import { LabelStyled } from 'components/User/UsersList/UserDetailDrawer/styled';
import isEmpty from 'lodash/isEmpty';
import React, { useEffect, useMemo, useState } from 'react';
import { UPDATE_COMPANY } from 'services/graphql/mutations/company';
import { INPUT_TYPE, LABEL_TYPE } from 'types/input';
import type { IService } from 'types/services';
import type { ITabDetailCommonProps } from 'types/UserTable';
import { defaultNotification } from 'utils';

const ServiceTypes: React.FC<ITabDetailCommonProps> = ({ serviceTypes, user, refetchUserData }) => {
  const [selectedServices, setSelectedServices] = useState<Record<string, boolean>>({});

  // update company instead of updating user due to serviceTypes are by company now
  const [updateCompany, { loading }] = useMutation(UPDATE_COMPANY);

  useEffect(() => {
    if (user?.company?.serviceTypes) {
      setSelectedServices(
        () =>
          user?.company?.serviceTypes?.reduce((acc: Record<string, boolean>, serviceType) => {
            acc[serviceType.id] = true;
            return acc;
          }, {}) || {},
      );
    }
  }, [user]);

  // const onServiceClick = useCallback((value: boolean, serviceTypeId: string) => {

  // }, [])

  const generateServiceTypesSelect = (serviceType: IService) => (
    <Col span={24} md={12} key={serviceType.id}>
      <InputComponent
        type={INPUT_TYPE.CHECKBOX}
        name={serviceType.id}
        label={serviceType.name}
        labelType={LABEL_TYPE.right}
        onChange={(v: boolean) => {
          setSelectedServices((c) => {
            const current = { ...c };
            if (v) {
              return { ...c, [serviceType.id]: true };
            }
            delete current[serviceType.id];
            return current;
          });
        }}
        value={selectedServices[serviceType.id] || false}
      />
    </Col>
  );

  const selectedServicesAsArray = useMemo(
    () => Object.keys(selectedServices).map((serviceId) => ({ id: serviceId })),
    [selectedServices],
  );

  const onSaveService = async () => {
    if (!selectedServicesAsArray.length) {
      return;
    }
    try {
      await updateCompany({
        variables: {
          filter: { id: user.company?.id },
          updatedDoc: {
            serviceTypes: selectedServicesAsArray,
          },
        },
      });
      refetchUserData?.();
      defaultNotification({ success: 'Update service types for user successfully!' });
    } catch (err) {
      console.log('ERROR', err);
      defaultNotification({ failure: 'Update user failed! Please try again.' });
    }
  };

  return (
    <>
      <div>
        <LabelStyled>Select service types</LabelStyled>
        {serviceTypes && serviceTypes.length > 0 && (
          <Row className='gx-m-0'>
            {serviceTypes.length > 1 && (
              <Col span={24}>
                <InputComponent
                  type={INPUT_TYPE.CHECKBOX}
                  name='all'
                  label='All'
                  labelType={LABEL_TYPE.right}
                  onChange={() => {
                    setSelectedServices(
                      selectedServicesAsArray.length === serviceTypes.length
                        ? {}
                        : serviceTypes.reduce((acc: any, s) => {
                            acc[s.id] = true;
                            return acc;
                          }, {}),
                    );
                  }}
                  value={selectedServicesAsArray.length === serviceTypes.length}
                />
              </Col>
            )}
            {serviceTypes.map(generateServiceTypesSelect)}
          </Row>
        )}
      </div>
      <div>
        {isEmpty(selectedServices) && (
          <ErrorMessageTextStyled className='gx-d-block gx-mb-3'>
            Need to select at least one service type
          </ErrorMessageTextStyled>
        )}
        <ConfirmButton isLoading={loading} onClick={onSaveService}>
          Save
        </ConfirmButton>
      </div>
    </>
  );
};

export default React.memo(ServiceTypes);
