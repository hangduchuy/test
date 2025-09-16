import { usStatesSelectOptions } from 'constants/usStates';
import type { EnumStringShippingServiceType } from 'types/appointments';
import { INPUT_TYPE } from 'types/input';
import type { InputProps } from 'types/profile';
import * as Yup from 'yup';

export const validationSchema = Yup.object({
  address1: Yup.string().required('Required'),
  address2: Yup.string().default(undefined),
  fileIds: Yup.array(),
  latitude: Yup.number(),
  longtitude: Yup.number(),
  shippingServiceType: Yup.mixed<EnumStringShippingServiceType>().oneOf([
    'FEDEX_2_DAY',
    'FEDEX_GROUND',
    'PRIORITY_OVERNIGHT',
    'STANDARD_OVERNIGHT',
  ]),
  city: Yup.string().required('Required'),
  date: Yup.string().required('Required'),
  signatoryIds: Yup.array().min(1, 'Required'),
  signedTime: Yup.string().required('Required'),
  state: Yup.string().required('Required'),
  zip: Yup.string()
    .matches(/(^\d{5}$)|(^\d{9}$)|(^\d{5}-\d{4}$)/, 'Wrong format')
    .required('Required'),
  autoGenShippingLabel: Yup.boolean().required(),
  labelFiles: Yup.array().when('autoGenShippingLabel', {
    is: true,
    then: (schema) => schema.notRequired(),
    otherwise: (schema) => schema.min(1, 'Required'),
  }),
  duration: Yup.string().required('Required'),
});

export const getAppointmentInitialValues = (): Yup.InferType<typeof validationSchema> => {
  return {
    address1: '',
    autoGenShippingLabel: false,
    city: '',
    date: '',
    fileIds: [],
    signatoryIds: [],
    labelFiles: [],
    latitude: 0,
    longtitude: 0,
    duration: 'Loading...',
    shippingServiceType: 'PRIORITY_OVERNIGHT',
    signedTime: '',
    state: '',
    zip: '',
  };
};

export const staticFormFields: InputProps[] = [
  {
    label: 'Address Line 1',
    name: 'address1',
    addressSuggestion: true,
    addressSuggestionSubFields: {
      address1: 'address1',
      city: 'city',
      zip: 'zip',
      state: 'state',
      longtitude: 'longtitude',
      latitude: 'latitude',
    },
  },
  { label: 'Address Line 2', name: 'address2' },
  { label: 'City', name: 'city' },
  {
    label: 'Zip',
    name: 'zip',
    sideFields: [
      {
        label: 'State',
        name: 'state',
        type: INPUT_TYPE.SELECT,
        size: 12,
        inputOptions: usStatesSelectOptions,
      },
    ],
  },
];
