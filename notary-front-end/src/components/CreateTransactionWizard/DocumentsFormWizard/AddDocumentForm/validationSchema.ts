import * as Yup from 'yup';

export const AddDocumentFormValidationSchema = Yup.object({
  description: Yup.string().required('Required'),
  files: Yup.array().min(1, 'Required').required('Required'),
  notes: Yup.string(),
});
