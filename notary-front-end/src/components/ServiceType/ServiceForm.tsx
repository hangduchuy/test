import { useMutation } from '@apollo/client';
import { Col, notification, Row } from 'antd';
import WithAddableInputFormTemplate from 'components/ProfileContent/WithAddableInputFormTemplate';
import type { INewInitialFieldsProps } from 'components/ProfileContent/WithAddableInputFormTemplate/types';
import React, { useState } from 'react';
import { CREATE_SERVICE_TYPE, UPDATE_SERVICE_TYPE } from 'services/graphql/mutations/services';
import type { IServiceRelatedFormProps } from 'types/serviceType';
import { getYupValidInputs } from 'utils';
import * as Yup from 'yup';

const validations = {
  name: Yup.string().required('Required'),
  description: Yup.string().required('Required'),
  // clientRON: Yup.string().required('Required'),
  // clientInPerson: Yup.string().required('Required'),
  // notaryGetRON: Yup.string().required('Required'),
  // notaryGetInPerson: Yup.string().required('Required'),
  clientRONFee: Yup.number().typeError('Must be number').moreThan(0, 'Must be bigger than 0').required('Required'),
  clientInPersonFee: Yup.number().typeError('Must be number').moreThan(0, 'Must be bigger than 0').required('Required'),
  notaryFeePercentage: Yup.number()
    .typeError('Must be number')
    .moreThan(0, 'Must be bigger than 0')
    .lessThan(100, 'Must be smaller than 100')
    .required('Required'),
};

const CreateServiceForm: React.FC<IServiceRelatedFormProps> = ({
  callbackOnCreateSuccess,
  refetch,
  activeService,
  callbackOnEditSuccess,
}) => {
  const [submitLoading, setSubmitLoading] = useState(false);

  const formInputFields: INewInitialFieldsProps[] = [
    {
      inputProps: [
        {
          name: 'name',
          label: 'Service name',
          defaultValue: activeService?.name,
        },
        {
          name: 'description',
          label: 'Description',
          defaultValue: activeService?.description,
        },
        {
          name: 'clientRONFee',
          label: 'Client Fee - RON',
          defaultValue: activeService?.defaultPrice?.clientRONFee,
          inputSettings: { prefix: '$' },
        },
        {
          name: 'clientInPersonFee',
          label: 'Client Fee - In Person',
          defaultValue: activeService?.defaultPrice?.clientInPersonFee,
          inputSettings: { prefix: '$' },
        },
        {
          name: 'notaryFeePercentage',
          label: 'Notary Surcharge',
          defaultValue: activeService?.defaultPrice?.notaryFeePercentage,
          inputSettings: { prefix: '%' },
        },
      ],
    },
  ];

  const [createService] = useMutation(CREATE_SERVICE_TYPE);
  const [updateService] = useMutation(UPDATE_SERVICE_TYPE);

  const callCreateService = async (values: any) => {
    try {
      const validInputs = await getYupValidInputs(values, validations);

      const newServiceTypeValues = {
        name: validInputs.name,
        description: validInputs.description,
        defaultPriceInput: {
          clientRONFee: parseFloat(validInputs.clientRONFee || ''),
          clientInPersonFee: parseFloat(validInputs.clientInPersonFee || ''),
          notaryFeePercentage: parseFloat(validInputs.notaryFeePercentage || ''),
        },
      };

      if (activeService) {
        await updateService({
          variables: {
            updatedDoc: newServiceTypeValues,
            filter: {
              id: activeService.id,
            },
          },
        });
        callbackOnEditSuccess?.();
      } else {
        await createService({
          variables: {
            doc: newServiceTypeValues,
          },
        });
        callbackOnCreateSuccess?.();
      }
      refetch?.();
      notification.success({ message: `${activeService ? 'Update' : 'Create'} service type successfully!` });
    } catch (err) {
      notification.error({ message: `${activeService ? 'Update' : 'Create'} Service type failure! Please try again` });
      console.log('ERROR', err);
    } finally {
      setSubmitLoading(false);
    }
  };

  const onSubmit = (values: any) => {
    setSubmitLoading(true);
    callCreateService(values);
  };

  return (
    <div style={{ maxHeight: 700, overflow: 'auto', padding: '20px' }}>
      <WithAddableInputFormTemplate
        initialFields={formInputFields}
        validation={validations}
        btnContainerQuerySelector='.service-form-submit-button'
        onSubmit={onSubmit}
        submitButtonLabel='Save'
        loading={submitLoading}
      />
      <Row className='gx-mt-3 gx-m-0'>
        <Col span={24}>
          <div className='service-form-submit-button' />
        </Col>
      </Row>
    </div>
  );
};

export default React.memo(CreateServiceForm);
