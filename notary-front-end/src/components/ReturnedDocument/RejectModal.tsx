import { Progress } from 'antd';
import { CancelButton, ConfirmButton } from 'components/common/DefaultFormButton';
import DefaultModal from 'components/common/DefaultModal';
import InputFieldsGenerator from 'components/InputFieldsGenerator';
import type { InputProps } from 'components/InputFieldsGenerator/types';
import { ReturnedDocumentStatus } from 'constants/file';
import { ERRORS } from 'constants/notify';
import useUploadTransactionAppointmentFile from 'hooks/useUploadTransactionAppointmentFile';
import { useYupForm } from 'hooks/useYupForm';
import type { FC } from 'react';
import React, { useEffect, useState } from 'react';
import type { IAppointment } from 'types/appointments';
import type { GeneralFunction } from 'types/common';
import type { IReturnedDocument } from 'types/file';
import { INPUT_TYPE } from 'types/input';
import { defaultNotification } from 'utils';
import * as Yup from 'yup';

import { DocumentActionModal } from './types';

const rejectionSchema = Yup.object({
  uploadedFiles: Yup.array().min(1, 'Need at least 1 document').required('Need at least 1 document'),
  reason: Yup.string().notRequired(),
});

const RejectModal: FC<{
  appointment: IAppointment;
  modalType?: string;
  closeHandler: GeneralFunction;
  callbackOnSuccess: GeneralFunction;
  returnedDocument?: IReturnedDocument;
}> = ({ modalType, closeHandler, callbackOnSuccess, returnedDocument, appointment }) => {
  const { uploadReturnedDocumentFeedback, uploadPercentage, loading } = useUploadTransactionAppointmentFile({
    showPercentage: true,
  });
  const [isRejectModal, setIsRejectModal] = useState(modalType === DocumentActionModal.REJECT);
  useEffect(() => {
    if (modalType === DocumentActionModal.REJECT) {
      setIsRejectModal(true);
    } else if (modalType === DocumentActionModal.ACCEPT) {
      setIsRejectModal(false);
    }
  }, [modalType]);

  const titlePrefix = isRejectModal ? 'Reject Document' : 'Accept Document';
  const acceptedFileTypesCommaList = 'image/*';
  const submitHandler = async (values: Yup.InferType<typeof rejectionSchema>) => {
    uploadReturnedDocumentFeedback({
      callbacks: {
        fail: () => {
          defaultNotification({ failure: ERRORS.DEFAULT_MUTATION_ERROR });
        },
        success: () => {
          closeHandler();
          callbackOnSuccess();
          defaultNotification({ success: `${titlePrefix} Successfully!` });
        },
      },
      files: values.uploadedFiles,
      appointmentId: appointment.id,
      details: { content: values.reason },
      status: isRejectModal ? ReturnedDocumentStatus.REJECTED : ReturnedDocumentStatus.ACCEPTED,
      notaryUploadDocument: returnedDocument?.id,
    });
  };

  const title = returnedDocument?.file ? `${returnedDocument?.file?.name}` : 'Document';
  const action = isRejectModal ? 'reject' : 'accept';

  const rejectingFormFields: InputProps[] = [
    {
      label: 'Upload Response Documents',
      name: 'uploadedFiles',
      type: INPUT_TYPE.FILE,
      inputSettings: {
        accept: acceptedFileTypesCommaList,
      },
    },
    {
      label: 'Please type the reason:',
      name: 'reason',
      type: INPUT_TYPE.TEXT_EDITOR,
    },
  ];

  const { ReactHookForm } = useYupForm({
    schema: isRejectModal ? rejectionSchema : undefined,
    defaultValues: { uploadedFiles: [], reason: '' },
  });

  return (
    <DefaultModal
      props={{
        visible: modalType === DocumentActionModal.REJECT || modalType === DocumentActionModal.ACCEPT,
        title: titlePrefix,
        onCancel: closeHandler,
        destroyOnClose: true,
        wrapClassName: isRejectModal ? 'reject-modal-wrapper' : 'accept-modal-wrapper',
        width: 570,
      }}>
      <ReactHookForm onSubmit={submitHandler}>
        <p className='my-2 text-base'>{`Are you sure you want to ${action} ${title}?`}</p>
        {isRejectModal && <InputFieldsGenerator formFields={rejectingFormFields} />}
        {loading && (
          <div style={{ padding: '10px 16px' }}>
            <Progress percent={uploadPercentage} strokeColor='#038fde' />
          </div>
        )}
        <div>
          <ConfirmButton className='gx-mb-0 gx-mt-2' htmlType='submit'>
            Save
          </ConfirmButton>
          <CancelButton type='default' className='gx-mb-0 gx-mt-2' onClick={closeHandler}>
            Cancel
          </CancelButton>
        </div>
      </ReactHookForm>
    </DefaultModal>
  );
};
export default RejectModal;
