import * as Yup from 'yup';

export const AddSignatoryFormValidationSchema = Yup.object({
  firstName: Yup.string().required('Required'),
  lastName: Yup.string().required('Required'),
  email: Yup.string().email('Wrong email format').required('Required'),
  phone: Yup.string().validatePhoneNumber('Wrong format').required(),
});
