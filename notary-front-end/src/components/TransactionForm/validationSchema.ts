import * as Yup from 'yup';

export const informationValidationSchema = Yup.object({
  reference: Yup.string().required('Required'),
  description: Yup.string().required('Required'),
  assigners: Yup.array().of(Yup.string().required('Required')).min(1, 'Required').required('Required'),
  transactionType: Yup.string().required('Required'),
  location: Yup.string().required('Required'),
  notaryOffer: Yup.number().typeError('Must be a number').min(1, 'Must be greater than 0').required('Required'),
  brokerPrice: Yup.number().required(),
  requiredScanDoc: Yup.boolean().required(),
});

export const addressValidation = Yup.object({
  address1: Yup.string().max(75, 'Maximum length is 75').required('Required'),
  address2: Yup.string().max(46, 'Maximum length is 46').notRequired(),
  city: Yup.string().max(50, 'Maximum length is 50').required('Required'),
  state: Yup.string().nullable().required('Required'),
  zip: Yup.string()
    .matches(/(^\d{5}$)|(^\d{9}$)|(^\d{5}-\d{4}$)/, 'Wrong format')
    .required('Required'),
  useDefaultLocation: Yup.boolean().required(),
});

type InformationSchemaType = Yup.InferType<typeof informationValidationSchema>;
type AddressSchemaType = Yup.InferType<typeof addressValidation>;
export type TransactionSchemaType = InformationSchemaType & AddressSchemaType;

export const transactionValidationSchema = informationValidationSchema.concat(addressValidation);
