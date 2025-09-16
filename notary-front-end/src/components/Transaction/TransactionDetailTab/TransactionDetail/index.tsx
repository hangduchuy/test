import { Col, Row } from 'antd';
import DefaultModal from 'components/common/DefaultModal';
import type { ICompactSignatory } from 'components/CreateTransactionWizard/types';
import ClientAssignTable from 'components/Transaction/ClientAssignTable';
import type { ITransactionForTransactionDetail } from 'components/Transaction/types';
import UserRatingMainModal from 'components/User/UserRating/UserRatingMainModal';
import { FORMAT_DATE, FORMAT_DATE_TIME } from 'constants/days';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import useUploadTransactionAppointmentFile from 'hooks/useUploadTransactionAppointmentFile';
import moment from 'moment';
import React, { useCallback, useState } from 'react';
import SweetAlert from 'react-bootstrap-sweetalert';
import { useTranslation } from 'react-i18next';
import {
  ICreateAppointmentInput,
  IUpdateAppointmentInput,
  NumberType,
  useAssignSignatoriesToTransactionMutation,
  useCreateAppointmentMutation,
  useDeleteAppointmentMutation,
  useDeleteFileMutation,
  useUpdateAppointmentMutation,
  useUpdateSignatoryMutation,
  useUpdateTransactionAppointmentMutation,
} from 'services/graphql/_generated_/hooks-types';
import type { IAppointment, IAppointmentState } from 'types/appointments';
import type { GeneralFunction } from 'types/common';
import type { IDocument, IFile } from 'types/file';
import { DocumentSubType } from 'types/file';
import type { INotaryAppointmentInputProps, ISignatoryInputProps } from 'types/transaction';
import { ModalTypeEnum } from 'types/transaction';
import { RoleEnum } from 'types/user';
import { defaultNotification, getFormattedDate } from 'utils';

import AppointmentModal from '../TransactionForm/AppointmentModal';
import DocumentModal from '../TransactionForm/DocumentModal';
import DocumentReturnLocationModal from '../TransactionForm/DocumentReturnLocationModal';
import SignatoryModal from '../TransactionForm/SignatoryModal';
import AppointmentList from './components/AppointmentList';
import DocumentList from './components/DocumentList';
import GeneralInformation from './components/GeneralInformation';
import SignatoryList from './components/SignatoryList';

const TransactionDetail: React.FC<{
  transaction?: ITransactionForTransactionDetail;
  refetchTransaction?: GeneralFunction;
}> = ({ transaction, refetchTransaction }) => {
  const [modalType, setModalType] = useState<ModalTypeEnum | undefined>();
  const [selectedSignatory, setSelectedSignatory] = useState<ISignatoryInputProps>();
  const [selectedAppointment, setSelectedAppointment] = useState<IAppointmentState>();
  const [selectedFile, setSelectedFile] = useState<IFile>();

  const [updateSignatory, { loading: updateSignatoryLoading }] = useUpdateSignatoryMutation();
  const [deleteFile] = useDeleteFileMutation();
  const [updateAppointment, { loading: updateAppointmentLoading }] = useUpdateAppointmentMutation();
  const [createAppointment, { loading: createAppointmentLoading }] = useCreateAppointmentMutation();
  const [deleteAppointment] = useDeleteAppointmentMutation();
  const [assignSignatoriesToTransaction, { loading: assignSignatoriesLoading }] =
    useAssignSignatoriesToTransactionMutation();

  const {
    uploadDocument,
    uploadPercentage,
    loading: uploadLabelLoading,
  } = useUploadTransactionAppointmentFile({
    showPercentage: true,
  });

  const { t } = useTranslation();

  const user = useCurrentLoggedInUser();
  const userRole = user.role;
  const isClient = userRole === RoleEnum.CLIENT;
  const isAdmin = userRole === RoleEnum.ADMIN;
  const isTransactionOwner = transaction?.createdBy.id === user?.id;
  const isAssigner = transaction?.assigners?.some((assigner) => assigner.id === user?.id);
  const isClientRelatedToTransaction = isClient && (isTransactionOwner || isAssigner);
  const initialDocument = transaction?.documents?.find((document) => document.subType === DocumentSubType.COMMON);

  const closeModal = () => {
    setModalType(undefined);
    setSelectedAppointment(undefined);
    setSelectedSignatory(undefined);
    setSelectedFile(undefined);
  };
  const mutationSuccess = (actionString?: string) => {
    defaultNotification({ success: actionString || 'Update transaction successfully!' });
    closeModal();
  };
  const mutationFailure = (err: any) => {
    console.error('err', err);
    defaultNotification({ failure: 'Something went wrong! Please try again.' });
  };

  const handleAssignTransactionSuccess = () => {
    refetchTransaction?.();
  };

  const handleAssignTransactionClick = useCallback(() => {
    setModalType(ModalTypeEnum.ASSIGN_TRANSACTION);
  }, []);

  const handleChangeReturnLocationButtonClick = useCallback(() => {
    setModalType(ModalTypeEnum.CHANGE_LOCATION);
  }, []);

  //* ********** Notary Information ************
  const handleVoteClick = useCallback((appointment: IAppointment) => {
    setModalType(ModalTypeEnum.VOTE_USER);
    setSelectedAppointment(appointment);
  }, []);

  const handleViewNotaryInformationClick = useCallback((appointment: IAppointment) => {
    setModalType(ModalTypeEnum.VIEW_INFORMATION);
    setSelectedAppointment(appointment);
  }, []);
  //* *********** Signatory Management **************
  const handleEditSignatoryFormConfirm = useCallback(async (newValue: ISignatoryInputProps, id: string) => {
    if (!id) {
      defaultNotification({ failure: "Signatory id isn't valid" });
    }
    // replace only the first contact
    const newMainContact = {
      number: newValue.phone,
      numberType: NumberType.CELL,
      type: 'MAIN',
      priority: 0,
      id: newValue.contacts[0]?.id,
    };

    const updatedDoc = {
      firstName: newValue.firstName,
      lastName: newValue.lastName,
      contactInputs: [newMainContact],
    };
    try {
      await updateSignatory({
        variables: {
          filter: {
            id,
          },
          updatedDoc,
        },
      });
      defaultNotification({ success: 'Update Signatory Successfully!' });
      setModalType(undefined);
    } catch (err) {
      defaultNotification({ failure: true });
    }
  }, []);

  const handleAddSignatoriesToTransaction = useCallback(
    async (signatories: ICompactSignatory[], callback?: GeneralFunction) => {
      if (signatories?.length === 0 || !transaction) {
        defaultNotification({ failure: true });
        return;
      }
      try {
        const signatoryIds = signatories.map((signatory) => signatory.id);
        await assignSignatoriesToTransaction({
          variables: {
            transaction: transaction.id,
            signatoryIds,
          },
        });
        refetchTransaction?.();
        defaultNotification({ success: 'Assign Signatories Successfully!' });
        setModalType(undefined);
        callback?.();
      } catch (error) {
        defaultNotification({ failure: true });
      }
    },
    [],
  );

  const handleEditSignatoryClick = useCallback((signatory: ISignatoryInputProps) => {
    setModalType(ModalTypeEnum.EDIT_SIGNATORY);
    setSelectedSignatory(signatory);
  }, []);

  const handleAddSignatoryClick = useCallback(() => {
    setModalType(ModalTypeEnum.ADD_SIGNATORY);
  }, []);

  //* *********** Document Management **************

  const handleAddDocumentClick = useCallback(() => {
    setModalType(ModalTypeEnum.ADD_DOCUMENT);
  }, []);

  const handleEditDocumentClick = useCallback((file: IFile) => {
    setModalType(ModalTypeEnum.EDIT_DOCUMENT);
    setSelectedFile(file);
  }, []);

  const handleDeleteFileClick = useCallback(async (file?: IFile, callback?: GeneralFunction) => {
    try {
      if (!file?.id) {
        throw new Error("Can't find file");
      }
      await deleteFile({ variables: { id: file.id } });
      refetchTransaction?.();
      defaultNotification({ success: 'Delete file successfully!' });
    } catch (err) {
      defaultNotification({ failure: true });
    }
    callback?.();
  }, []);

  //* *********** Appointment Management **************
  const handleAddAppointmentClick = useCallback(() => {
    setModalType(ModalTypeEnum.ADD_NOTARY_APPOINTMENT);
  }, []);

  const handleEditAppointmentClick = useCallback((appointment: IAppointment) => {
    setModalType(ModalTypeEnum.EDIT_NOTARY_APPOINTMENT);
    setSelectedAppointment(appointment);
  }, []);

  const handleDeleteAppointmentClick = useCallback((appointment: IAppointment) => {
    setModalType(ModalTypeEnum.DELETE_NOTARY_APPOINTMENT);
    setSelectedAppointment(appointment);
  }, []);

  const callDeleteAppointmentMutation = async () => {
    if (!selectedAppointment?.id) {
      return;
    }
    try {
      await deleteAppointment({
        variables: {
          id: selectedAppointment.id,
        },
      });
      refetchTransaction?.();
      mutationSuccess('Delete appointment successfully');
    } catch (err) {
      mutationFailure(err);
    }
  };

  const createAppointmentMutation = async (input: ICreateAppointmentInput, labelFiles?: IFile[]) => {
    try {
      const { data: appointmentResponse } = await createAppointment({
        variables: {
          input,
        },
      });

      const newAppointmentId = appointmentResponse?.createAppointment?.id;
      if (!newAppointmentId) {
        throw new Error('Create appointment unsuccessfully');
      }

      const successMessage = 'Create appointment successfully';
      //TODO: Need to refactor to use signS3Url and add fileIds to createAppointment input
      if (!input.autoGenShippingLabel && labelFiles) {
        await uploadDocument({
          files: labelFiles as any,
          transactionId: transaction?.id,
          appointmentIds: [newAppointmentId],
          subType: DocumentSubType.SHIPPING_LABEL,
          callbacks: {
            success: () => {
              mutationSuccess(successMessage);
              //TODO: For temporary approach to get new label file
              refetchTransaction?.();
            },
            fail: (err) => mutationFailure(err),
          },
        });
      } else {
        mutationSuccess(successMessage);
      }
    } catch (err) {
      // do nothing
      mutationFailure(err);
    }
  };

  const updateAppointmentMutation = async (input: IUpdateAppointmentInput, labelFiles: IFile[]) => {
    try {
      if (!selectedAppointment) {
        throw new Error('Selected appointment is not valid');
      }
      // Determine if the label file has changed
      const [labelFile] = labelFiles;
      const isLabelFileChanged = !!(labelFile as any)?.originFileObj;

      const updatedFileIds = [...(input.fileIds || []), ...(!isLabelFileChanged ? [(labelFile as any).uid] : [])];

      await updateAppointment({
        variables: {
          input: {
            ...input,
            fileIds: updatedFileIds,
          },
        },
      });

      const successMessage = 'Update appointment successfully';
      //TODO: Need to refactor to use signS3Url and handle fileIds to updateAppointment input
      if (!input.autoGenShippingLabel && isLabelFileChanged) {
        await uploadDocument({
          files: labelFiles as any,
          transactionId: transaction?.id,
          appointmentIds: [selectedAppointment!.id || ''],
          subType: DocumentSubType.SHIPPING_LABEL,
          existedFiles: selectedAppointment.labelFiles,
          callbacks: {
            success: () => {
              mutationSuccess(successMessage);

              //TODO: For temporary approach to get new label file
              refetchTransaction?.();
            },
            fail: (err) => mutationFailure(err),
          },
        });
      } else {
        mutationSuccess(successMessage);
      }
    } catch (err) {
      // do nothing
      mutationFailure(err);
    }
  };

  const handleAppointmentFormConfirm = useCallback(
    (appointment: INotaryAppointmentInputProps) => {
      if (!appointment.labelFiles || appointment.labelFiles.length === 0) {
        defaultNotification({ failure: 'Something went wrong! Please try again.' });
        return;
      }

      const [appointmentDate] = getFormattedDate(appointment.date);
      const convertedAppointmentDate = moment(appointmentDate).format(FORMAT_DATE);

      const input: ICreateAppointmentInput = {
        transactionId: transaction!.id,
        description: appointment.description,
        type: appointment.type,
        signatoryIds: appointment.signatoryIds,
        date: moment(`${convertedAppointmentDate} ${appointment.signedTime}`, FORMAT_DATE_TIME).toISOString(),
        address: {
          address1: appointment.address1,
          address2: appointment.address2,
          city: appointment.city,
          state: appointment.state,
          zip: appointment.zip,
          coordinate: [appointment.longtitude, appointment.latitude],
        },
        fileIds: [...(appointment.fileIds || [])],
        autoGenShippingLabel: appointment.autoGenShippingLabel,
        shippingOptions: appointment.shippingServiceType ? { serviceType: appointment.shippingServiceType } : undefined,
      };

      if (selectedAppointment) {
        delete input.transactionId;
        updateAppointmentMutation(
          {
            ...input,
            id: selectedAppointment.id!,
          },
          appointment.labelFiles,
        );
      } else {
        createAppointmentMutation(input, appointment.labelFiles);
      }
    },
    [selectedAppointment],
  );

  /* ************* Common Delete ************* */
  const deleteModalsName = [ModalTypeEnum.DELETE_SIGNATORY, ModalTypeEnum.DELETE_NOTARY_APPOINTMENT];
  const isDeleteModalShown = !!modalType && deleteModalsName.includes(modalType);
  const handleDeleteConfirmClick = () => {
    switch (modalType) {
      case ModalTypeEnum.DELETE_NOTARY_APPOINTMENT:
        callDeleteAppointmentMutation();
        break;

      default:
        break;
    }
  };

  const colClassName = 'h-[inherit] py-4 overflow-y-auto';
  return (
    <>
      {(isClientRelatedToTransaction || isAdmin) && (
        <UserRatingMainModal
          modalType={modalType}
          selectedAppointment={selectedAppointment}
          closeModal={closeModal}
          refetchTransactionData={refetchTransaction}
        />
      )}
      {isClientRelatedToTransaction && (
        <>
          <DefaultModal
            props={{
              width: 800,
              style: { maxWidth: '100%', padding: 0 },
              visible: modalType === ModalTypeEnum.ASSIGN_TRANSACTION,
              title: 'Assign Transaction',
              onCancel: closeModal,
            }}>
            <ClientAssignTable
              transactionId={transaction?.id}
              callbackOnAssignSuccess={handleAssignTransactionSuccess}
            />
          </DefaultModal>
          <SignatoryModal
            modalType={modalType}
            editSignatory={handleEditSignatoryFormConfirm}
            onAssignSignatoriesToTransactionClick={handleAddSignatoriesToTransaction}
            closeModal={closeModal}
            backToPreviousStep={closeModal}
            data={selectedSignatory}
            isLoading={updateSignatoryLoading || assignSignatoriesLoading}
          />
          <DocumentModal
            modalType={modalType}
            closeModal={closeModal}
            transaction={transaction}
            file={selectedFile}
            refetchTransactionData={refetchTransaction}
          />
          <AppointmentModal
            transactionTypeConfigurations={transaction?.transactionType?.configs}
            modalType={modalType}
            isLoading={updateAppointmentLoading || createAppointmentLoading || uploadLabelLoading}
            data={selectedAppointment}
            transaction={transaction}
            addAppointment={handleAppointmentFormConfirm}
            editAppointment={handleAppointmentFormConfirm}
            closeModal={closeModal}
            filePercentageUpload={uploadPercentage}
            fileUploadLoading={uploadLabelLoading}
          />
          <DocumentReturnLocationModal
            transaction={transaction}
            visible={modalType === ModalTypeEnum.CHANGE_LOCATION}
            closeModal={closeModal}
            refetchTransactionData={refetchTransaction}
          />
          <SweetAlert
            show={isDeleteModalShown}
            error
            title={t('appModule.deleteRecordTitle')}
            confirmBtnText={t('appModule.delete')}
            onConfirm={handleDeleteConfirmClick}
            onCancel={closeModal}
            showCancel
            reverseButtons>
            {t('appModule.deleteRecordBody')}
          </SweetAlert>
        </>
      )}
      <Row className='!mx-0 h-full px-3'>
        <Col xxl={7} xl={6} lg={6} md={7} className={colClassName}>
          <GeneralInformation
            transaction={transaction}
            onAssignTransactionClick={handleAssignTransactionClick}
            onChangeReturnLocationButtonClick={handleChangeReturnLocationButtonClick}
            isAllowAction={isClientRelatedToTransaction}
          />
        </Col>
        <Col xxl={5} xl={6} lg={6} md={7} className={`${colClassName} flex flex-1 flex-col border-x`}>
          <div className='flex h-full flex-1 flex-col'>
            <div className='flex flex-1 flex-col overflow-y-auto border-b md:-mr-4'>
              <SignatoryList
                signatories={transaction?.signatories}
                onEditSignatoryClick={handleEditSignatoryClick}
                onAddSignatoryClick={handleAddSignatoryClick}
                isAllowAction={isClientRelatedToTransaction}
              />
            </div>
            <div className='flex flex-1 flex-col overflow-y-auto pt-4 md:-mr-4'>
              <DocumentList
                document={initialDocument as unknown as IDocument}
                isAllowAction={isClientRelatedToTransaction}
                onAddDocumentClick={handleAddDocumentClick}
                onEditDocumentClick={handleEditDocumentClick}
                handleDeleteFileClick={handleDeleteFileClick}
              />
            </div>
          </div>
        </Col>
        <Col
          xxl={12}
          xl={12}
          lg={12}
          md={10}
          className={colClassName}
          style={{
            paddingRight: '0.5rem',
          }}>
          <AppointmentList
            appointments={transaction?.appointments as unknown as IAppointment[]}
            assigners={transaction?.assigners}
            onAddAppointmentClick={handleAddAppointmentClick}
            onEditAppointmentClick={handleEditAppointmentClick}
            onRemoveAppointmentClick={handleDeleteAppointmentClick}
            onVoteClick={handleVoteClick}
            onViewNotaryInformationClick={handleViewNotaryInformationClick}
            isAllowAction={isClientRelatedToTransaction}
          />
        </Col>
      </Row>
    </>
  );
};

export default React.memo(TransactionDetail);
