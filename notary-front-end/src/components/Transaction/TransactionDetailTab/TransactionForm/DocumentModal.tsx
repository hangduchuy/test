import { useMutation } from '@apollo/client';
import { Col, notification, Progress } from 'antd';
import { CancelButton, ConfirmButton } from 'components/common/DefaultFormButton';
import DefaultModal from 'components/common/DefaultModal';
import { InputComponent } from 'components/common/Input';
import type { ICheckboxPropsInCheckboxGroup } from 'components/common/Input/new/types';
import { ErrorMessageTextStyled } from 'components/ErrorContainer/styled';
import InputFieldsGenerator from 'components/InputFieldsGenerator';
import type { InputProps } from 'components/InputFieldsGenerator/types';
import { FORMAT_DATE_TIME_FOR_DISPLAY } from 'constants/days';
import useUploadTransactionAppointmentFile from 'hooks/useUploadTransactionAppointmentFile';
import { useYupForm } from 'hooks/useYupForm';
import moment from 'moment';
import React, { useMemo, useState } from 'react';
import { DELETE_FILE_SINGLE, UPDATE_FILE } from 'services/graphql/mutations/files';
import type { GeneralFunction } from 'types/common';
import type { IFile } from 'types/file';
import { DocumentSubType } from 'types/file';
import { INPUT_TYPE, LABEL_TYPE } from 'types/input';
import type { ModalType } from 'types/transaction';
import { defaultNotification, getFileUrl } from 'utils';
import * as Yup from 'yup';

import type { IDocumentModalTransaction } from './types';

const documentSchema = Yup.object({
  description: Yup.string(),
  notes: Yup.string(),
  file: Yup.array().required('Required'),
});

const DocumentModal: React.FC<{
  modalType?: ModalType;
  closeModal: GeneralFunction;
  transaction?: IDocumentModalTransaction;
  file?: IFile;
  refetchTransactionData?: GeneralFunction;
}> = ({ modalType, closeModal, transaction, file, refetchTransactionData }) => {
  const [loading, setLoading] = useState(false);

  const [updateFile] = useMutation(UPDATE_FILE);
  const [deleteFile] = useMutation(DELETE_FILE_SINGLE);

  const isModalVisible = modalType?.includes('Document');
  const isEditModal = modalType?.includes('edit');
  const appointments = transaction?.appointments;
  // const uploadPercentageThreshold = 75;

  // useEffect(() => {
  //   const fileUploadListener = (data: any) => {
  //     if (uploadPercentage < uploadPercentageThreshold)
  //       setUploadPercentage(data >= uploadPercentageThreshold ? uploadPercentageThreshold : data);
  //   };
  //   uploadFileProgressEvent.addListener(UPLOAD_FILE, fileUploadListener);
  //   return () => {
  //     uploadFileProgressEvent.removeListener(UPLOAD_FILE, fileUploadListener);
  //   };
  // }, []);

  // useEffect(() => {
  //   let timer: any;
  //   const maxTime = 500;
  //   const minTime = 200;
  //   const maxValue = 5;
  //   const minValue = 3;
  //   if (uploadPercentage >= uploadPercentageThreshold && uploadPercentage <= 95) {
  //     timer = setTimeout(() => {
  //       if (uploadPercentage === 0) clearTimeout(timer);
  //       setUploadPercentage((c) => c + Math.floor(Math.random() * (maxValue - minValue) + minValue));
  //     }, Math.random() * (maxTime - minTime) + minTime);
  //   }
  //   return () => {
  //     clearTimeout(timer);
  //   };
  // }, [uploadPercentage]);

  const formInitValues = {
    description: file?.details.description,
    notes: file?.details.notes,
    file: file
      ? [
          {
            uid: file.id,
            name: file.name,
            url: getFileUrl(file.id),
          },
        ]
      : undefined,
  };

  const documentFormFields: InputProps[] = [
    {
      name: 'description',
      label: 'Document Description',
    },
    {
      name: 'notes',
      label: 'Notes',
      type: INPUT_TYPE.TEXT_AREA,
    },
    {
      name: 'file',
      type: INPUT_TYPE.FILE,
      label: 'Document',
      inputSettings: {
        accept: 'image/*, .pdf',
        multiple: false,
        maxCount: 1,
        singleFileOnly: true,
      },
    },
  ];

  const checkboxProps: ICheckboxPropsInCheckboxGroup[] = useMemo(
    () =>
      appointments?.map((app, index) => {
        const date = moment(app?.date || '').format(FORMAT_DATE_TIME_FOR_DISPLAY);
        return {
          name: app.id,
          label: `Appointment ${index + 1} - ${date}`,
          value: app.files?.some((f) => f.id === file?.id),
        };
      }) || [],
    [appointments, file],
  );

  const onUploadSuccess = () => {
    setLoading(false);
    refetchTransactionData?.();
    closeModal();
    notification.success({
      message: 'Upload document successfully',
      duration: 2,
    });
  };

  const onUploadFailure = () => {
    setLoading(false);
    notification.error({
      message: 'Upload failed! Please try again',
      duration: 2,
    });
  };
  const { uploadDocument, uploadPercentage } = useUploadTransactionAppointmentFile();
  const onSubmitForm = async (v: any) => {
    setLoading(true);
    const uploadDocumentData = {
      details: { description: v.description, notes: v.notes },
      files: v.file,
      transactionId: transaction?.id || '',
      subType: DocumentSubType.COMMON,
    };

    const appointmentIds = Object.entries(v.appointments || {})
      .filter(([_, isSelected]) => isSelected)
      .map(([id]) => id);

    if (isEditModal) {
      try {
        const currentFile = uploadDocumentData.files?.length > 0 && uploadDocumentData.files[0];
        if (!currentFile || !currentFile.uid) {
          defaultNotification({ failure: true });
          return;
        }

        const isUploadOtherFile = currentFile.uid !== file?.id;
        if (isUploadOtherFile) {
          uploadDocument({
            callbacks: {
              fail: onUploadFailure,
              success: async () => {
                // remove old file
                await deleteFile({
                  variables: {
                    id: file?.id,
                  },
                });
                onUploadSuccess();
              },
            },
            appointmentIds,
            ...uploadDocumentData,
          });
          return;
        }
        const { details } = uploadDocumentData;
        await updateFile({
          variables: {
            filter: {
              id: currentFile.uid,
            },
            updatedDoc: {
              details,
              appointmentIds,
            },
          },
        });
        onUploadSuccess();
      } catch (error) {
        onUploadFailure();
      }
    } else {
      uploadDocument({
        callbacks: {
          fail: onUploadFailure,
          success: onUploadSuccess,
        },
        appointmentIds,
        ...uploadDocumentData,
      });
    }

    // dispatch(
    //   FileAction.uploadDocumentStart(
    //     {
    //       ...uploadDocumentData,
    //       ...(appointmentIds.length > 0 ? { appointmentIds: JSON.stringify(appointmentIds) } : {}),
    //     },
    //     { callbackOnSuccess: onUploadSuccess, callbackOnFailure: onUploadFailure },
    //   ),
    // );
  };

  const { ReactHookForm } = useYupForm({
    schema: documentSchema,
    defaultValues: formInitValues,
    enableReinitialize: true,
  });

  return (
    <DefaultModal
      props={{
        visible: isModalVisible,
        title: `${isEditModal ? 'Edit' : 'Add'} Document`,
        onCancel: closeModal,
        destroyOnClose: true,
      }}>
      <ReactHookForm onSubmit={onSubmitForm} className='gx-signin-form gx-form-row0'>
        <InputFieldsGenerator formFields={documentFormFields} />
        {loading && (
          <div style={{ padding: '10px 16px' }}>
            <Progress percent={uploadPercentage} strokeColor='#038fde' />
          </div>
        )}
        {(transaction?.appointments?.length || 0) > 0 ? (
          <InputComponent
            style={{ padding: '0 16px', marginTop: 10 }}
            name='appointments'
            label='Use Document with Appointment'
            labelStyle={{ fontWeight: 500, marginBottom: 10 }}
            labelType={LABEL_TYPE.above}
            type={INPUT_TYPE.CHECKBOX_GROUP}
            checkboxGroupProps={checkboxProps}
          />
        ) : (
          <Col span={24} className='gx-pb-2'>
            <ErrorMessageTextStyled>No Appointment to link Documents with.</ErrorMessageTextStyled>
          </Col>
        )}
        <div style={{ paddingLeft: 16 }}>
          <ConfirmButton className='gx-mb-0 gx-mt-2' htmlType='submit' isLoading={loading}>
            {isEditModal ? 'Save' : 'Create'}
          </ConfirmButton>
          <CancelButton type='default' className='gx-mb-0 gx-mt-2' onClick={closeModal} loading={loading}>
            Cancel
          </CancelButton>
        </div>
      </ReactHookForm>
    </DefaultModal>
  );
};

export default React.memo(DocumentModal);
