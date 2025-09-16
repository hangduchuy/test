import { useMutation } from '@apollo/client';
import TabLayout from 'components/TabLayout';
import { useYupForm } from 'hooks/useYupForm';
import React from 'react';
import { UPDATE_LOCATION } from 'services/graphql/mutations/location';
import { defaultNotification } from 'utils';
import * as Yup from 'yup';

import { useLocationFormProps } from '../../LocationForm/hooks';
import LocationFormBasic from '../../LocationForm/LocationFormBasic';
import type { ILocationTabDetailProps } from '../types';

const validationSchema = Yup.object({
  name: Yup.string().required('Required'),
  number: Yup.string().validatePhoneNumber('Wrong format'),
  address1: Yup.string().required('Required'),
  city: Yup.string().required('Required'),
  state: Yup.string().required('Required'),
  zip: Yup.string().required('Required'),
});

const LocationGeneralInformation: React.FC<ILocationTabDetailProps> = ({ location, refetchLocationData }) => {
  const [updateLocation, { loading }] = useMutation(UPDATE_LOCATION);

  const { locationGeneralInformationFormProps, locationGeneralInformationInitialValues } = useLocationFormProps({
    location,
  });

  const callUpdateLocationMutation = async (v: Yup.InferType<typeof validationSchema>) => {
    // replace only the first contact
    const { name, number, ...address } = v;

    try {
      await updateLocation({
        variables: {
          filter: {
            id: location.id,
          },
          updatedDoc: {
            name,
            number,
            address,
          },
        },
      });
      defaultNotification({ success: 'Update User Successfully!' });
      refetchLocationData?.();
    } catch (err) {
      defaultNotification({ failure: true });
    }
  };

  const onSubmit = (v: Yup.InferType<typeof validationSchema>) => {
    callUpdateLocationMutation(v);
  };

  const { methods, ReactHookForm } = useYupForm({
    schema: validationSchema,
    defaultValues: locationGeneralInformationInitialValues,
    enableReinitialize: true,
  });

  return (
    <ReactHookForm onSubmit={onSubmit} className='h-full'>
      <TabLayout loading={loading} onClick={methods.handleSubmit(onSubmit)}>
        <LocationFormBasic inputProps={locationGeneralInformationFormProps} />
      </TabLayout>
    </ReactHookForm>
  );
};

export default React.memo(LocationGeneralInformation);
