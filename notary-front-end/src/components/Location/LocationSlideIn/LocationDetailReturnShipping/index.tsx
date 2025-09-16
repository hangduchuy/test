import { useMutation } from '@apollo/client';
import TabLayout from 'components/TabLayout';
import { useYupForm } from 'hooks/useYupForm';
import get from 'lodash/get';
import React, { useEffect, useState } from 'react';
import { UPDATE_LOCATION } from 'services/graphql/mutations/location';
import { defaultNotification } from 'utils';
import * as Yup from 'yup';

import { useLocationFormProps, useShippingAccountNoValidateMutation } from '../../LocationForm/hooks';
import LocationFormBasic from '../../LocationForm/LocationFormBasic';
import type { ILocationTabDetailProps } from '../types';

const validationSchema = Yup.object({
  fedExAccountNumber: Yup.string().notRequired(),
});

const LocationDetailReturnShipping: React.FC<ILocationTabDetailProps> = ({ location, refetchLocationData }) => {
  const [loading, setLoading] = useState(false);
  const [updateLocation] = useMutation(UPDATE_LOCATION);
  const { locationReturnShippingInitialValues, locationDocumentShippingReturnFormProps } = useLocationFormProps({
    location,
  });

  const callUpdateLocationMutation = async (v: Yup.InferType<typeof validationSchema>) => {
    const { fedExAccountNumber } = v;

    try {
      await updateLocation({
        variables: {
          filter: {
            id: location.id,
          },
          updatedDoc: {
            returnShippingAccount: {
              accountNo: fedExAccountNumber,
            },
          },
        },
      });
      defaultNotification({ success: 'Update User Successfully!' });
      refetchLocationData?.();
    } catch (err) {
      defaultNotification({ failure: true });
    } finally {
      setLoading(false);
    }
  };

  const validateShippingAccountNumber = useShippingAccountNoValidateMutation();

  const onSubmit = async (v: Yup.InferType<typeof validationSchema>) => {
    setLoading(true);
    validateShippingAccountNumber(v.fedExAccountNumber || '').then((response) => {
      if (!get(response, 'error')) callUpdateLocationMutation(v);
      else {
        setLoading(false);
      }
    });
  };

  const { methods, ReactHookForm } = useYupForm({
    schema: validationSchema,
    defaultValues: locationReturnShippingInitialValues,
    enableReinitialize: true,
  });

  useEffect(() => {
    methods.reset();
  }, [location, methods]);

  return (
    <ReactHookForm onSubmit={onSubmit}>
      {(props) => (
        <div className='h-full'>
          <TabLayout loading={loading} onClick={props.handleSubmit}>
            <LocationFormBasic inputProps={locationDocumentShippingReturnFormProps} />
          </TabLayout>
        </div>
      )}
    </ReactHookForm>
  );
};

export default React.memo(LocationDetailReturnShipping);
