import { Progress } from 'antd';
import ButtonWithSpinner from 'components/common/ButtonWithSpinner';
import { CancelButton } from 'components/common/DefaultFormButton';
import InputFieldsGenerator from 'components/InputFieldsGenerator';
import type { InputProps } from 'components/InputFieldsGenerator/types';
import { ERRORS } from 'constants/notify';
import useUploadTransactionAppointmentFile from 'hooks/useUploadTransactionAppointmentFile';
import { useYupForm } from 'hooks/useYupForm';
import React from 'react';
import { useSelector } from 'react-redux';
import AuthSelectors from 'redux/auth/auth.selectors';
import type { IAppointment } from 'types/appointments';
import type { GeneralFunction } from 'types/common';
import { INPUT_TYPE } from 'types/input';
import { defaultNotification, getReturnedDocumentViewUrl } from 'utils';
import * as Yup from 'yup';

const schema = Yup.object({
  uploadedFiles: Yup.array().min(1, 'Need at least 1 document').required('Need at least 1 document'),
});

const UploadReturnedDocumentForm: React.FC<{
  appointment: IAppointment;
  closeModal?: GeneralFunction;
  refetch?: GeneralFunction;
}> = ({ appointment, closeModal, refetch }) => {
  const token = useSelector(AuthSelectors.getAccessToken);
  const { uploadReturnedDocument, uploadPercentage, loading } = useUploadTransactionAppointmentFile({
    showPercentage: true,
  });
  const { uploadedFiles } = appointment;

  const formFields: InputProps[] = [
    {
      label: 'Upload Signed Documents',
      name: 'uploadedFiles',
      type: INPUT_TYPE.FILE,
      inputSettings: {
        accept: 'image/*, .pdf',
        singleFileOnly: true,
      },
    },
  ];

  const initValues = {
    uploadedFiles:
      uploadedFiles?.map((f) => ({
        uid: f.id,
        name: f.name,
        url: getReturnedDocumentViewUrl(f.id, token || '', f.name),
        status: 'done',
      })) || [],
  };

  const { ReactHookForm } = useYupForm({
    schema,
    defaultValues: initValues,
    enableReinitialize: true,
  });

  const onSubmit = (v: Yup.InferType<typeof schema>) => {
    uploadReturnedDocument({
      callbacks: {
        fail: () => {
          defaultNotification({ failure: ERRORS.DEFAULT_MUTATION_ERROR });
        },
        success: () => {
          defaultNotification({ success: 'Upload documents successfully!' });
          closeModal?.();
          refetch?.();
        },
      },
      files: v.uploadedFiles,
      appointmentId: appointment.id,
      existedFile: appointment?.uploadedFiles && appointment.uploadedFiles[0],
    });
  };

  return (
    <div>
      <ReactHookForm onSubmit={onSubmit}>
        <InputFieldsGenerator formFields={formFields} />
        {loading && (
          <div style={{ padding: '10px 16px' }}>
            <Progress percent={uploadPercentage} strokeColor='#038fde' />
          </div>
        )}
        <div className='flex'>
          <div>
            <ButtonWithSpinner htmlType='submit' isLoading={loading}>
              Save
            </ButtonWithSpinner>
          </div>
          <div className='ml-3'>
            <CancelButton onClick={closeModal}>Cancel</CancelButton>
          </div>
        </div>
      </ReactHookForm>
    </div>
  );
};

export default React.memo(UploadReturnedDocumentForm);
