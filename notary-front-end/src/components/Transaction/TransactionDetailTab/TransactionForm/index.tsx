/* eslint-disable complexity */
import { useMutation } from '@apollo/client';
import { Col, Row, Tooltip } from 'antd';
import AddressFormatComponent from 'components/common/AddressFormatComponent';
import AvatarGroup from 'components/common/AvatarGroup';
import DefaultModal from 'components/common/DefaultModal';
import IconComponent from 'components/common/IconComponent';
import type { ICompactSignatory } from 'components/CreateTransactionWizard/types';
import InputFieldsGenerator from 'components/InputFieldsGenerator';
import type { DataFieldProps } from 'components/InputFieldsGenerator/types';
import ClientAssignTable from 'components/Transaction/ClientAssignTable';
import { useDeleteFile } from 'components/Transaction/hooks/useDeleteFile';
import {
  InputsContainerStyled,
  TextOnlyButtonStyled,
  TransactionFormContainerStyled,
  TransactionSectionContainerStyled,
} from 'components/Transaction/styled';
import { useAppointmentMutations } from 'components/Transaction/TransactionDetailTab/TransactionForm/hooks';
import UserRatingMainModal from 'components/User/UserRating/UserRatingMainModal';
import { FORMAT_DATE, FORMAT_DATE_TIME } from 'constants/days';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import flatten from 'lodash/flatten';
import isEmpty from 'lodash/isEmpty';
import moment from 'moment';
import type { ReactElement } from 'react';
import React, { useEffect, useMemo, useState } from 'react';
import SweetAlert from 'react-bootstrap-sweetalert';
import { useTranslation } from 'react-i18next';
import { ICreateAppointmentInput, TransactionStatusEnum } from 'services/graphql/_generated_/hooks-types';
import {
  ASSIGN_SIGNATORY_TRANSACTION,
  DISASSOCIATE_SIGNATORY_TRANSACTION,
} from 'services/graphql/mutations/transactions';
import { UPDATE_SIGNATORY } from 'services/graphql/mutations/users';
import type { IAppointment, IAppointmentState } from 'types/appointments';
import type { GeneralFunction } from 'types/common';
import type { IDocument } from 'types/file';
import { DocumentSubType } from 'types/file';
import type {
  INotaryAppointmentInputProps,
  ISignatoryInputProps,
  ModalType,
  TransactionPageProps,
} from 'types/transaction';
import { ModalTypeEnum } from 'types/transaction';
import type { IContactType } from 'types/user';
import { ContactNumberType, RoleEnum } from 'types/user';
import { defaultNotification, fastGetDefaultAvatarUrl, formatCurrency, formatListNames, getFormattedDate } from 'utils';

import AppointmentList from './AppoinmentList';
import AppointmentModal from './AppointmentModal';
import DocumentList from './DocumentList';
import DocumentModal from './DocumentModal';
import DocumentReturnLocationModal from './DocumentReturnLocationModal';
import NotaryTableModal from './NotaryTableModal';
import SectionHeader from './SectionHeader';
import SignatoryCard from './SignatoryCard';
import SignatoryModal from './SignatoryModal';
import TransactionModal from './TransactionModal';

const TransactionDetailMobile: React.FC<TransactionPageProps> = ({
  data: transactionData,
  transactionTypesData,
  refetchTransactionData,
  callbackOnFailure,
  callbackOnSuccess,
  userPermittedLocationsData,
  fetchNextPageLocationData,
}) => {
  const [modalType, setModalType] = useState<ModalType | undefined>();
  const [signatoriesData, setSignatoriesData] = useState<Record<string, ISignatoryInputProps>>();
  const [notaryAppointments, setNotaryAppointments] = useState<Record<string, IAppointmentState>>();
  const [selectedSignatory, setSelectedSignatory] = useState<ISignatoryInputProps>();
  const [selectedAppointment, setSelectedAppointment] = useState<IAppointmentState>();
  const [selectedFile, setSelectedFile] = useState<any>();

  const { t } = useTranslation();
  const user = useCurrentLoggedInUser();

  const userRole = user?.role;
  const isClient = userRole === RoleEnum.CLIENT;
  const { status } = transactionData || {};
  const isDroppedTransaction = status === TransactionStatusEnum.CANCELLED || status === TransactionStatusEnum.CLOSED;
  const isMatchedTransaction = status === TransactionStatusEnum.MATCHED;
  const isTransactionEditable = !(isDroppedTransaction || isMatchedTransaction);

  const transactionType =
    transactionTypesData?.find((tt) => tt.id === transactionData?.transactionType.id) ||
    transactionData?.transactionType;
  const isOwnerTransaction = transactionData?.createdBy.id === user?.id;
  const isAssigner = transactionData?.assigners?.some((u) => u.id === user?.id);
  const isClientRelatedToTransaction = isClient && (isOwnerTransaction || isAssigner);
  // Query service & transaction price

  const [assignSignatoriesToTransaction, { loading: assignSignatoriesLoading }] =
    useMutation(ASSIGN_SIGNATORY_TRANSACTION);

  // Get documents with COMMON subtype
  const [transactionAppointmentDocument] = useMemo(
    () =>
      transactionData?.documents?.reduce((acc, doc) => {
        let fileTypeIndex = 0;
        if (doc.subType === DocumentSubType.SHIPPING_LABEL) {
          fileTypeIndex = 2;
        }
        if (doc.subType === DocumentSubType.SCANNED) {
          fileTypeIndex = 1;
        }
        acc[fileTypeIndex] = doc;
        return acc;
      }, [] as IDocument[]) || [],
    [transactionData?.documents],
  );

  useEffect(() => {
    setSignatoriesData(
      transactionData?.assignedAppointmentSignatories?.reduce((acc: Record<string, any>, signatory) => {
        acc[signatory.id] = signatory;
        return acc;
      }, {}) || {},
    );
    setNotaryAppointments(() =>
      transactionData && transactionData.appointments
        ? flatten([transactionData.appointments]).reduce((acc: Record<string, any>, appointment, index) => {
            const tweakedAppointment =
              transactionData.status === TransactionStatusEnum.CANCELLED
                ? {
                    ...appointment,
                    status: undefined,
                    id: undefined,
                  }
                : appointment;
            acc[tweakedAppointment?.id || index] = tweakedAppointment;
            return acc;
          }, {})
        : {},
    );
    if (selectedAppointment) {
      const newSelectedAppointment = transactionData?.appointments?.find(
        (appointment) => appointment.id === selectedAppointment.id,
      );
      if (newSelectedAppointment) setSelectedAppointment(newSelectedAppointment);
    }
  }, [transactionData, transactionTypesData]);

  const PaymentComponent = useMemo(
    () =>
      transactionData?.isPaid ? (
        <IconComponent name='check-circle-o' color='#81D742' />
      ) : (
        <IconComponent name='close-circle' color='red' />
      ),
    [transactionData],
  );

  const transactionTextField: DataFieldProps[] = useMemo(() => {
    const feeField = { label: 'Location', value: transactionData?.location?.name };
    return transactionData
      ? [
          {
            label: 'Payment Status',
            value: PaymentComponent,
            sideFields: [{ ...feeField, size: 12 }],
          },
        ]
      : [feeField];
  }, [transactionData]);

  const onAssignTransactionClick = () => {
    // setModalType('assign-transaction');
    setModalType(ModalTypeEnum.ASSIGN_TRANSACTION);
  };

  const transactionFormField: DataFieldProps[] = useMemo(() => {
    const assigners = transactionData?.assigners || [];
    // const transactionPrice = transactionData?.price;
    return [
      { value: transactionData?.requiredScanDoc ? 'Yes' : 'No', label: 'Require Scanned Electronic Delivery' },
      {
        label: 'Description',
        value: transactionData?.description || '',
        sideFields: [{ label: 'Reference Number', value: transactionData?.reference || '', size: 12 }],
      },
      // {
      //   label: isAdmin ? 'Average Notary Earnings per Appointment (Fee deducted)' : 'Notary Price Per Appointment',
      //   value:
      //     formatCurrency(
      //       isAdmin
      //         ? (transactionData?.notaryGet || 0) / (transactionData?.appointments?.length || 1)
      //         : transactionPrice?.notaryInPersonOffer || 0,
      //     ) || 'Not Specified',
      //   sideFields: [
      //     {
      //       label: 'Transaction Type',
      //       value: transactionType?.name,
      //       size: 12,
      //     },
      //   ],
      // },
      // {
      //   label: 'System Fee Per Appointment',
      //   value: formatCurrency(transactionPrice?.systemInPersonFee || 0) || 'Not Specified',
      //   sideFields: [{ label: 'Total Fee', value: formatCurrency(transactionData?.clientFee || 0), size: 12 }],
      // },
      ...transactionTextField,
      { label: 'Total Fees', value: formatCurrency(transactionData?.clientFee || 0) },
      {
        label: 'Assigned To',
        value: (() => {
          let assignersJSX: ReactElement;
          if (assigners.length > 1) {
            assignersJSX = (
              <Tooltip
                title={formatListNames(assigners.map((assigner) => `${assigner.firstName} ${assigner.lastName}`))}
                placement='top'>
                <div>
                  <AvatarGroup sources={assigners.map((assigner) => fastGetDefaultAvatarUrl(assigner))} />
                </div>
              </Tooltip>
            );
          } else if (assigners.length === 1) {
            assignersJSX = (
              <div>
                {assigners[0].firstName} {assigners[0].lastName}
              </div>
            );
          } else {
            assignersJSX = <div>None</div>;
          }

          return (
            <div className='gx-d-flex gx-align-items-center'>
              {assignersJSX}
              {userRole === RoleEnum.CLIENT && (
                <div>
                  <TextOnlyButtonStyled className='gx-ml-2' onClick={onAssignTransactionClick}>
                    Set Participants
                  </TextOnlyButtonStyled>
                </div>
              )}
            </div>
          );
        })(),
      },
    ];
  }, [transactionData, transactionType]);

  const defaultReturnCompletedDocumentsDataProps: DataFieldProps[] = useMemo(() => {
    const documentReturnAddress: Record<string, any> = transactionData?.returnShippingAddress || {};
    return [
      {
        label: 'Address',
        value: <AddressFormatComponent addressDetail={documentReturnAddress} separateLines />,
      },
    ];
  }, [transactionData]);

  const closeModal = () => {
    setModalType(undefined);
    setSelectedSignatory(undefined);
    setSelectedAppointment(undefined);
    setSelectedFile(undefined);
  };

  const handleBackToPreviousModal = () => {
    setSelectedSignatory(undefined);
    setSelectedAppointment(undefined);
    setSelectedFile(undefined);

    switch (modalType) {
      case ModalTypeEnum.ADD_SIGNATORY:
        setModalType(ModalTypeEnum.VIEW_AND_ADD_SIGNATORY);
        break;
      case ModalTypeEnum.EDIT_SIGNATORY:
        setModalType(undefined);
        break;
      // add more ...
      default:
        break;
    }
  };

  const mutationSuccess = (actionString?: string) => {
    defaultNotification({ success: actionString || 'Update transaction successfully!' });
    refetchTransactionData?.();
    callbackOnSuccess?.();
    closeModal();
  };

  const mutationFailure = (err: any) => {
    console.error('err', err);
    defaultNotification({ failure: 'Something went wrong! Please try again.' });
    callbackOnFailure?.();
  };

  const {
    callCreateAppointmentMutation,
    callDeleteAppointmentMutation,
    callUpdateAppointmentMutation,
    createAppointmentLoading,
    updateAppointmentLoading,
    uploadLabelLoading,
    uploadPercentage,
  } = useAppointmentMutations({
    callbacksOnCreate: { callbackOnFailure: mutationFailure, callbackOnSuccess: mutationSuccess },
    callbacksOnDelete: { callbackOnFailure: mutationFailure, callbackOnSuccess: mutationSuccess },
    callbacksOnUpdate: { callbackOnFailure: mutationFailure, callbackOnSuccess: mutationSuccess },
    selectedAppointment,
  });

  // UPDATE TRANSACTION MUTATION

  const [removeSignatoryTransaction] = useMutation(DISASSOCIATE_SIGNATORY_TRANSACTION);
  const [updateSignatory, { loading: updateSignatoryLoading }] = useMutation(UPDATE_SIGNATORY);

  // SIGNATORY MODAL ACTIONS

  const onEditSignatoryClick = (sigData: ISignatoryInputProps) => {
    setModalType(ModalTypeEnum.EDIT_SIGNATORY);
    setSelectedSignatory(sigData);
  };

  const onDeleteSignatoryClick = (sigData: ISignatoryInputProps) => {
    setModalType(ModalTypeEnum.DELETE_SIGNATORY);
    setSelectedSignatory(sigData);
  };

  const onAddSignatoryClick = () => {
    setModalType(ModalTypeEnum.ADD_SIGNATORY);
  };

  const handleConfirmDeleteSignatory = async () => {
    try {
      await removeSignatoryTransaction({
        variables: {
          transaction: transactionData?.id,
          assigner: selectedSignatory?.id || '',
        },
      });
      mutationSuccess('Remove signatory successfully!');
    } catch (error) {
      defaultNotification({ failure: 'Remove signatory error!' });
    }
  };

  const handleEditSignatoryFormConfirm = async (newValue: ISignatoryInputProps, id: string) => {
    if (!id) {
      defaultNotification({ failure: "Signatory id isn't valid" });
    }
    // replace only the first contact
    const newMainContact: IContactType = {
      number: newValue.phone,
      numberType: ContactNumberType.CELL,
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
      refetchTransactionData?.();
      callbackOnSuccess?.();
    } catch (err) {
      defaultNotification({ failure: true });
    }
  };

  // APPOINTMENT ACTIONS

  const onAddAppointmentClick = () => {
    setModalType(ModalTypeEnum.ADD_NOTARY_APPOINTMENT);
  };

  const onEditAppointmentClick = (appointmentData: IAppointment, id: string) => {
    setModalType(ModalTypeEnum.EDIT_NOTARY_APPOINTMENT);
    setSelectedAppointment({ ...appointmentData, id });
  };

  const onDeleteAppointmentClick = (appointmentData: IAppointment, id: string) => {
    setModalType(ModalTypeEnum.DELETE_NOTARY_APPOINTMENT);
    setSelectedAppointment({ ...appointmentData, id });
  };

  const onAppointmentFormConfirm = (appointmentData: INotaryAppointmentInputProps, id: string) => {
    const [appointmentDate] = getFormattedDate(appointmentData.date);
    const convertedAppointmentDate = moment(appointmentDate).format(FORMAT_DATE);
    const input: ICreateAppointmentInput = {
      transactionId: appointmentData.transactionId,
      description: appointmentData.description,
      type: appointmentData.type,
      signatoryIds: appointmentData.signatoryIds,
      // duration: parseFloat(`${appointmentData.duration}`) * 3600,
      date: moment(`${convertedAppointmentDate} ${appointmentData.signedTime}`, FORMAT_DATE_TIME).toISOString(),
      address: {
        address1: appointmentData.address1,
        address2: appointmentData.address2,
        city: appointmentData.city,
        state: appointmentData.state,
        zip: appointmentData.zip,
        coordinate: [appointmentData.longtitude, appointmentData.latitude],
      },
      fileIds: appointmentData.fileIds || [],
      autoGenShippingLabel: appointmentData.autoGenShippingLabel,
      shippingOptions: appointmentData.shippingServiceType
        ? { serviceType: appointmentData.shippingServiceType }
        : undefined,
    };

    if (selectedAppointment) {
      delete input.transactionId;
      callUpdateAppointmentMutation(
        {
          ...input,
          id,
        },
        appointmentData.labelFiles!,
        appointmentData.transactionId,
      );
    } else {
      callCreateAppointmentMutation(input, appointmentData.labelFiles!);
    }
  };

  const onConfirmDeleteAppointment = () => {
    callDeleteAppointmentMutation(selectedAppointment?.id || '', 'Appointment deleted');
  };

  const isAppointmentEmpty = isEmpty(notaryAppointments);

  const deleteModalsName = [`${ModalTypeEnum.DELETE_SIGNATORY}`, `${ModalTypeEnum.DELETE_NOTARY_APPOINTMENT}`];
  const isDeleteModalShown = useMemo(() => !!modalType && deleteModalsName.includes(modalType), [modalType]);
  let onDeleteConfirm: GeneralFunction = onDeleteSignatoryClick;
  switch (modalType) {
    case ModalTypeEnum.DELETE_SIGNATORY:
      onDeleteConfirm = handleConfirmDeleteSignatory;
      break;
    case ModalTypeEnum.DELETE_NOTARY_APPOINTMENT:
      onDeleteConfirm = onConfirmDeleteAppointment;
      break;
    default:
      break;
  }

  const onAddNotaryClick = (appointmentData: IAppointment) => {
    setModalType(ModalTypeEnum.NOTARY);
    setSelectedAppointment({ ...appointmentData });
  };
  const onVoteClick = (appointmentData: IAppointment) => {
    setModalType(ModalTypeEnum.VOTE_USER);
    setSelectedAppointment({ ...appointmentData });
  };
  const onViewNotaryInformationClick = (appointmentData: IAppointment) => {
    setModalType(ModalTypeEnum.VIEW_INFORMATION);
    setSelectedAppointment({ ...appointmentData });
  };
  const handleAddSignatoriesToTransaction = async (signatories: ICompactSignatory[], callback?: GeneralFunction) => {
    if (signatories?.length === 0) {
      return;
    }
    try {
      const signatoryIds = signatories.map((signatory) => signatory.id);
      await assignSignatoriesToTransaction({
        variables: {
          transaction: transactionData?.id,
          signatoryIds,
        },
      });
      refetchTransactionData?.();
      defaultNotification({ success: 'Assign Signatories Successfully!' });
      setModalType(undefined);
      callback?.();
    } catch (error) {
      defaultNotification({ failure: true });
    }
  };
  // DOCUMENTS ACTIONS
  const onAddDocumentClick = () => {
    setModalType(ModalTypeEnum.ADD_DOCUMENT);
  };

  const onEditFileClick = (document?: IDocument) => {
    setModalType(ModalTypeEnum.EDIT_DOCUMENT);
    setSelectedFile(document);
  };

  const { onDeleteFileClick } = useDeleteFile(refetchTransactionData);

  const showTransactionFormModal = () => {
    setModalType(ModalTypeEnum.TRANSACTION_FORM);
  };

  const onAssignTransactionSuccess = () => {
    refetchTransactionData?.();
    callbackOnSuccess?.();
  };

  // return document location action
  const onChangeReturnLocationButtonClick = () => {
    setModalType(ModalTypeEnum.CHANGE_LOCATION);
  };

  return (
    <>
      <NotaryTableModal
        visible={modalType === ModalTypeEnum.NOTARY}
        closeModal={closeModal}
        selectedAppointment={selectedAppointment}
      />
      <DefaultModal
        props={{
          width: 800,
          style: { maxWidth: '100%', padding: 0 },
          visible: modalType === ModalTypeEnum.ASSIGN_TRANSACTION,
          title: 'Assign Transaction',
          onCancel: closeModal,
        }}>
        <ClientAssignTable transactionId={transactionData?.id} callbackOnAssignSuccess={onAssignTransactionSuccess} />
      </DefaultModal>
      <UserRatingMainModal
        modalType={modalType}
        selectedAppointment={selectedAppointment}
        closeModal={closeModal}
        refetchTransactionData={refetchTransactionData}
      />
      <TransactionFormContainerStyled className='transaction-form-container'>
        <SweetAlert
          show={isDeleteModalShown}
          error
          title={t('appModule.deleteRecordTitle')}
          confirmBtnText={t('appModule.delete')}
          onConfirm={onDeleteConfirm}
          onCancel={closeModal}
          showCancel
          reverseButtons>
          {t('appModule.deleteRecordBody')}
        </SweetAlert>
        <TransactionSectionContainerStyled className='gx-form-row0 gx-w-100'>
          <SectionHeader
            buttonTitle={isTransactionEditable && isClientRelatedToTransaction ? 'Edit Transaction' : undefined}
            onHeaderButtonClick={showTransactionFormModal}>
            Transaction
          </SectionHeader>
          <TransactionModal
            closeForm={closeModal}
            visible={modalType === ModalTypeEnum.TRANSACTION_FORM}
            selectedTransactionType={transactionType}
            transactionTypes={transactionTypesData}
            transaction={transactionData}
            locations={userPermittedLocationsData}
            fetchNextPageLocationData={fetchNextPageLocationData}
          />
          <InputsContainerStyled className='fields-container transaction-detail-content'>
            <Row className='gx-m-0 gx-p-0'>
              <Col span={24} className='gx-m-0 gx-p-0'>
                <InputFieldsGenerator dataFields={transactionFormField} />
              </Col>
            </Row>
          </InputsContainerStyled>
        </TransactionSectionContainerStyled>
        <TransactionSectionContainerStyled>
          <SignatoryModal
            modalType={isClientRelatedToTransaction ? modalType : undefined}
            closeModal={closeModal}
            backToPreviousStep={handleBackToPreviousModal}
            editSignatory={handleEditSignatoryFormConfirm}
            onAssignSignatoriesToTransactionClick={handleAddSignatoriesToTransaction}
            data={selectedSignatory}
            isLoading={updateSignatoryLoading || assignSignatoriesLoading}
          />

          <SectionHeader separatorPosition='top' buttonTitle='+ Signatory' onHeaderButtonClick={onAddSignatoryClick}>
            Signatories
          </SectionHeader>
          {(transactionData?.signatories || []).length > 0 ? (
            <Row className='gx-mx-0'>
              {transactionData?.signatories?.map((signatory) => (
                <SignatoryCard onEditClick={onEditSignatoryClick} key={signatory.id} signatoryData={signatory} />
              ))}
            </Row>
          ) : (
            <Row className='gx-mx-0 transaction-detail-content max-w-3xl'>
              <Col span={24}>
                <p style={{ fontSize: 16 }}>No Signatories Assigned</p>
                <p>
                  A signatory is any person who will be signing transaction documents. You can create one or more
                  signatories for this transaction. At least one signatory is required.
                </p>
              </Col>
            </Row>
          )}
        </TransactionSectionContainerStyled>
        <TransactionSectionContainerStyled>
          <AppointmentModal
            transactionTypeConfigurations={transactionData?.transactionType?.configs}
            isLoading={updateAppointmentLoading || createAppointmentLoading || uploadLabelLoading}
            modalType={modalType}
            closeModal={closeModal}
            addAppointment={onAppointmentFormConfirm}
            editAppointment={onAppointmentFormConfirm}
            data={selectedAppointment}
            signatoriesData={signatoriesData}
            transaction={transactionData}
            filePercentageUpload={uploadPercentage}
            fileUploadLoading={uploadLabelLoading}
          />
          <SectionHeader
            separatorPosition='top'
            buttonTitle={isClientRelatedToTransaction ? '+ Appointment' : undefined}
            onHeaderButtonClick={onAddAppointmentClick}>
            Appointments
          </SectionHeader>
          {isAppointmentEmpty && (
            <Row className='gx-mx-0 transaction-detail-content max-w-3xl'>
              <Col span={24}>
                <p style={{ fontSize: 16 }}>No Notary Appointments Created</p>
                <p>
                  Notary appointments are created for one or more signatories per appointment. More than one notary
                  appointment can be created for this transaction. Each appointment can be linked to the specific
                  transaction documents that need to be signed by the selected signatories.
                </p>
              </Col>
            </Row>
          )}
          {/* Appointment form */}
          {/* <InputFieldsGenerator formFields={notaryAppointmentFormField} /> */}
          <AppointmentList
            onAddNotaryClick={onAddNotaryClick}
            onVoteClick={onVoteClick}
            onViewNotaryInformationClick={onViewNotaryInformationClick}
            onEditClick={isClientRelatedToTransaction ? onEditAppointmentClick : undefined}
            onDeleteClick={isClientRelatedToTransaction ? onDeleteAppointmentClick : undefined}
            data={notaryAppointments}
            assigners={transactionData?.assigners}
            signatoriesData={signatoriesData}
            // shippingLabelDocument={transactionShippingDocument}
          />
        </TransactionSectionContainerStyled>
        {isClientRelatedToTransaction && (
          <TransactionSectionContainerStyled>
            <DocumentModal
              modalType={modalType}
              closeModal={closeModal}
              file={selectedFile}
              transaction={transactionData}
              refetchTransactionData={refetchTransactionData}
            />
            <SectionHeader
              separatorPosition='top'
              buttonTitle={isClientRelatedToTransaction ? '+ Document' : undefined}
              onHeaderButtonClick={onAddDocumentClick}>
              Documents
            </SectionHeader>

            <div className='transaction-detail-content'>
              <DocumentList
                onEditFileClick={onEditFileClick}
                onDeleteFileClick={onDeleteFileClick}
                files={transactionAppointmentDocument?.files}
              />
            </div>
          </TransactionSectionContainerStyled>
        )}
        <TransactionSectionContainerStyled>
          <DocumentModal
            modalType={modalType}
            closeModal={closeModal}
            file={selectedFile}
            transaction={transactionData}
            refetchTransactionData={refetchTransactionData}
          />
          <SectionHeader
            separatorPosition='top'
            buttonTitle={isClientRelatedToTransaction ? 'Change Location' : undefined}
            onHeaderButtonClick={onChangeReturnLocationButtonClick}>
            Completed Document Return Address
          </SectionHeader>
          <DocumentReturnLocationModal
            transaction={transactionData}
            visible={modalType === ModalTypeEnum.CHANGE_LOCATION}
            closeModal={closeModal}
            refetchTransactionData={refetchTransactionData}
          />
          <InputsContainerStyled className='fields-container transaction-detail-content px-4'>
            <InputFieldsGenerator dataFields={defaultReturnCompletedDocumentsDataProps} />
          </InputsContainerStyled>
        </TransactionSectionContainerStyled>
      </TransactionFormContainerStyled>
    </>
  );
};

export default React.memo(TransactionDetailMobile);
