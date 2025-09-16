import * as Yup from 'yup';

export const appointmentSchema = Yup.object({
  signatoryTransactionType: Yup.mixed().required('Required'),
  date: Yup.string().required('Required'),
  signedTime: Yup.string().required('Required'),
  address1: Yup.string().required('Required'),
  address2: Yup.string(),
  city: Yup.string().required('Required'),
  state: Yup.string().required('Required'),
  zip: Yup.string()
    .matches(/(^\d{5}$)|(^\d{9}$)|(^\d{5}-\d{4}$)/, 'Wrong format')
    .required('Required'),
  description: Yup.string(),
  longtitude: Yup.number(),
  latitude: Yup.number(),
  notaryOffer: Yup.number(),
  duration: Yup.string(),
});
