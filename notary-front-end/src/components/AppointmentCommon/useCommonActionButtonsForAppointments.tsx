import { useMutation } from '@apollo/client';
import type { ModalProps } from 'antd/lib/modal';
import AppointmentWrapper from 'components/AppointmentCommon/AppointmentWrapper';
import CancelAppointmentForm from 'components/AppointmentCommon/CancelAppointmentForm';
import CardActionButton from 'components/AppointmentsTabs/CardActionButton';
import NotaryRejectModal from 'components/AppointmentsTabs/NotaryRejectModal';
import DefaultModal from 'components/common/DefaultModal';
import UploadDocumentForm from 'components/Document/UploadDocumentForm';
import NotaryModal from 'components/NotaryModal';
import NotaryTable from 'components/Transaction/TransactionDetailTab/TransactionForm/NotaryTableModal/NotaryTable';
import UserRatingVoteModal from 'components/User/UserRating/components/modal/UserRatingVoteModal';
import RatingModal from 'components/User/UserRating/components/RatingModal';
import { SWEET_ALERT_TYPE_PROPS } from 'constants/appointment';
import { ERRORS } from 'constants/notify';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import type { ReactElement } from 'react';
import React, { useCallback, useMemo, useState } from 'react';
import SweetAlert from 'react-bootstrap-sweetalert';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import SelectedAppointmentContactAction from 'redux/selected-contact/selected-contact.action';
import type { ISelectedAppointmentContactState } from 'redux/selected-contact/types';
import { AppointmentStatus } from 'services/graphql/_generated_/hooks-types';
import { GENERATE_APPOINTMENT_SHIPPING_LABEL, UPDATE_APPOINTMENT } from 'services/graphql/mutations/appointments';
import { CREATE_NEGOTIATION } from 'services/graphql/mutations/negotiation';
import { GET_RETURNED_DOCUMENT } from 'services/graphql/queries/returnedDocument.query';
import type { IAssignment } from 'types/appointmentAssignments';
import type { IAppointment } from 'types/appointments';
import { AppointmentNotaryTypeDisplay, DocumentStatus, NotaryAppointmentModalEnum } from 'types/appointments';
import type { GeneralFunction } from 'types/common';
import type { IDocument } from 'types/file';
import { NegotiationStatus } from 'types/negotiation';
import type { ITransactionType } from 'types/services';
import type { INotary } from 'types/user';
import { defaultNotification, getCurrentAssignment, getEncryptedFilesLinks } from 'utils';

const WIDE_MODAL_STYLES = {
  width: 850,
  style: { maxWidth: '100%', padding: 0 },
  bodyStyle: { padding: '16px 24px' },
};

export const useCommonActionButtonsForAppointments = ({
  appointment,
  refetch,
  transactionTypesData,
}: {
  appointment: IAppointment;
  refetch?: GeneralFunction;
  transactionTypesData?: ITransactionType[];
}): any => {
  const currentUser = useCurrentLoggedInUser();
  const [modalType, setModalType] = useState<NotaryAppointmentModalEnum>();
  const [prevModalProps, setPrevModalProps] = useState<ModalProps>({});
  const [updateAppointment] = useMutation(UPDATE_APPOINTMENT);
  const [createNegotiation] = useMutation(CREATE_NEGOTIATION);
  const dispatch = useDispatch();
  const { t } = useTranslation();

  const closeModal = () => {
    setModalType(undefined);
  };

  const mutationComplete = (error?: any) => {
    if (!error) {
      defaultNotification({ success: 'Request changed successfully!' });
      refetch?.();
    } else {
      console.error('Error', error);
      defaultNotification({ failure: 'Something went wrong! Please try again' });
    }
  };

  const mutateNegotiation = async ({
    assignment,
    status,
    message,
    desiredPrice,
  }: {
    assignment?: IAssignment;
    status?: NegotiationStatus;
    message?: string;
    desiredPrice?: number;
  }) => {
    if (!assignment) return;
    try {
      await createNegotiation({
        variables: {
          doc: {
            assignment: assignment.id,
            status,
            desiredPrice,
            message,
          },
        },
      });
      mutationComplete();
    } catch (err) {
      mutationComplete(err);
    }
  };

  const mutateAppointment = async (appointmentParam: IAppointment, updatedDocs?: Record<string, any>) => {
    try {
      await updateAppointment({
        variables: {
          filter: {
            id: appointmentParam.id,
          },
          updatedDoc: updatedDocs,
        },
        refetchQueries: [
          {
            query: GET_RETURNED_DOCUMENT,
            variables: {
              appointmentId: appointmentParam.id,
            },
          },
        ],
      });
      defaultNotification({ success: 'Update Appointment Status successfully!' });
      refetch?.();
    } catch (err) {
      defaultNotification({ failure: ERRORS.DEFAULT_MUTATION_ERROR });
    } finally {
      closeModal();
    }
  };

  const assignNotaryClick = () => {
    setModalType(NotaryAppointmentModalEnum.NOTARY);
  };

  const acceptAppointmentClick = (assignment?: IAssignment) => {
    mutateNegotiation({
      assignment,
      status: NegotiationStatus.ACCEPTED,
    });
  };
  const rejectAppointmentClick = (assignment?: IAssignment, message?: string) => {
    mutateNegotiation({
      assignment,
      message,
      status: NegotiationStatus.REJECTED,
    });
  };

  const handleNegotiateAppointment = (assignment?: IAssignment, price?: number, message?: string) => {
    if (!price) {
      return;
    }
    mutateNegotiation({
      assignment,
      desiredPrice: price,
      message,
    });
  };
  const openRejectNotaryDeal = () => {
    setModalType(NotaryAppointmentModalEnum.ASSIGN_APPOINTMENT_REJECT);
  };
  const cancelAppointmentClick = () => {
    setModalType(NotaryAppointmentModalEnum.CANCEL);
  };
  const completeAppointmentClick = () => {
    setModalType(NotaryAppointmentModalEnum.COMPLETE_APPOINTMENT);
  };
  const appointmentCardClick = () => {
    setModalType(NotaryAppointmentModalEnum.DETAIL);
  };
  const markAppointmentMailedClick = () => {
    setModalType(NotaryAppointmentModalEnum.MAIL_COMPLETE);
  };
  const markAppointmentUploadedClick = () => {
    setModalType(NotaryAppointmentModalEnum.UPLOAD_COMPLETE);
  };
  const uploadDocumentClick = () => {
    setModalType(NotaryAppointmentModalEnum.UPLOAD);
  };
  const viewRatingClick = () => {
    setModalType(NotaryAppointmentModalEnum.RATINGS);
  };
  const votePartner = () => {
    setModalType(NotaryAppointmentModalEnum.VOTE_NOTARY);
  };
  const viewInformation = () => {
    setModalType(NotaryAppointmentModalEnum.VIEW_INFORMATION);
  };

  const markAppointmentAsCompleted = (appointmentParam?: IAppointment) => {
    mutateAppointment(appointmentParam || appointment, { status: AppointmentStatus.COMPLETED });
  };

  const confirmMarkAppointmentMailed = (appointmentParam?: IAppointment) => {
    mutateAppointment(appointmentParam || appointment, { documentStatus: DocumentStatus.MAILED });
  };

  const confirmMarkAppointmentUploaded = (appointmentParam?: IAppointment) => {
    mutateAppointment(appointmentParam || appointment, { documentStatus: DocumentStatus.SCANNED });
  };

  const [generateShippingLabel, { loading: generateShippingLabelLoading }] = useMutation(
    GENERATE_APPOINTMENT_SHIPPING_LABEL,
  );

  const getShippingLabel = async (appointmentParam?: IAppointment) => {
    const appointmentMarked = appointmentParam || appointment;

    if (appointmentMarked.labelFiles?.length) {
      const [file] = appointmentMarked.labelFiles;
      const { viewUrl } = await getEncryptedFilesLinks(file.id, file.name);
      window.open(viewUrl, '_blank');
      refetch?.();
      return;
    }
    try {
      const response = await generateShippingLabel({
        variables: { appointmentId: appointmentMarked.id },
      });
      const document: IDocument = response.data.generateShippingLabel;

      if (document?.files?.length) {
        const file = document?.files?.[0] || {};
        const { viewUrl } = await getEncryptedFilesLinks(file.id, file.name);
        window.open(viewUrl, '_blank');
      }
      refetch?.();
    } catch (err) {
      const error = JSON.parse(JSON.stringify(err));
      console.log(error);

      if (error?.errors?.code === 'RECIPIENTS.ADDRESSSTATEORPROVINCECODE.MISMATCH') {
        defaultNotification({ failure: 'Recipient state and postal code mismatch!' });
      }
      defaultNotification({ failure: ERRORS.DEFAULT_MUTATION_ERROR });
    }
  };

  const contactClick = (appointmentParam?: IAppointment) => {
    const appointmentMarked = appointmentParam || appointment;
    const contactInfo: Partial<ISelectedAppointmentContactState> = {
      description: appointmentMarked.description,
      id: appointmentMarked.chatRoom?.id || '',
      active: true,
      date: appointmentMarked.date,
      chatRoom: appointmentMarked.chatRoom,
    };
    dispatch(SelectedAppointmentContactAction.setSelectedAppointmentContact(contactInfo));
  };

  const modalProps = useMemo(() => {
    const isModalVisible = !!modalType && !SWEET_ALERT_TYPE_PROPS.includes(modalType);
    const tempBaseProps = {
      onCancel: closeModal,
      visible: isModalVisible,
    };

    switch (modalType) {
      case NotaryAppointmentModalEnum.NOTARY: {
        const notaryModalProps = {
          ...tempBaseProps,
          ...WIDE_MODAL_STYLES,
          title: 'Add Notary',
          width: 1200,
          onCancel: closeModal,
          destroyOnClose: true,
          maskClosable: false,
        };

        setPrevModalProps(notaryModalProps);
        return notaryModalProps;
      }

      case NotaryAppointmentModalEnum.RATINGS: {
        const ratingsProps = {
          ...tempBaseProps,
          ...WIDE_MODAL_STYLES,
          title: appointment.status === AppointmentStatus.COMPLETED ? t('rating.partnerRating') : 'Assigners',
          destroyOnClose: true,
          maskClosable: true,
        };

        setPrevModalProps(ratingsProps);
        return ratingsProps;
      }

      case NotaryAppointmentModalEnum.DETAIL: {
        const detailProps = {
          ...tempBaseProps,
          title: `Appointment - ${AppointmentNotaryTypeDisplay[appointment.type]}`,
          onCancel: closeModal,
        };

        setPrevModalProps(detailProps);
        return detailProps;
      }
      case NotaryAppointmentModalEnum.CANCEL: {
        const cancelProps = {
          ...tempBaseProps,
          title: `Cancel Appointment`,
        };

        setPrevModalProps(cancelProps);
        return cancelProps;
      }
      case NotaryAppointmentModalEnum.UPLOAD: {
        const uploadProps = {
          ...tempBaseProps,
          title: `Upload Signed Documents`,
        };

        setPrevModalProps(uploadProps);
        return uploadProps;
      }
      case NotaryAppointmentModalEnum.VIEW_INFORMATION: {
        const viewInformationProps = {
          ...tempBaseProps,
          onCancel: closeModal,
          width: 1000,
        };

        setPrevModalProps(viewInformationProps);
        return viewInformationProps;
      }
      case NotaryAppointmentModalEnum.VOTE_NOTARY: {
        const voteNotaryProps = {
          ...tempBaseProps,
          title: t('rating.rateModelTitle'),
        };

        setPrevModalProps(voteNotaryProps);
        return voteNotaryProps;
      }
      case NotaryAppointmentModalEnum.ASSIGN_APPOINTMENT_REJECT: {
        const rejectModalDealProps = {
          ...tempBaseProps,
          destroyOnClose: true,
          wrapClassName: 'reject-modal-wrapper',
          width: 570,
          title: t('appointment.reject'),
        };

        setPrevModalProps(rejectModalDealProps);
        return rejectModalDealProps;
      }
      default: {
        return { ...prevModalProps, ...tempBaseProps };
      }
    }
  }, [modalType]);

  const renderModalContent = useCallback(() => {
    const ownedAssignment = getCurrentAssignment(appointment.assignments, currentUser);
    let ContentComponent: ReactElement = <></>;
    switch (modalType) {
      case NotaryAppointmentModalEnum.NOTARY:
        ContentComponent = (
          <NotaryTable
            callbacks={{ callbackOnSuccess: closeModal }}
            selectedAppointment={appointment}
            refetchTransactionData={refetch}
          />
        );
        break;
      case NotaryAppointmentModalEnum.DETAIL:
        ContentComponent = (
          <AppointmentWrapper
            appointment={appointment}
            transactionTypesData={transactionTypesData}
            viewRatingClick={viewRatingClick}
          />
        );
        break;
      case NotaryAppointmentModalEnum.CANCEL:
        ContentComponent = (
          <CancelAppointmentForm assignment={ownedAssignment} closeModal={closeModal} refetch={refetch} />
        );
        break;
      case NotaryAppointmentModalEnum.UPLOAD:
        ContentComponent = <UploadDocumentForm appointment={appointment} closeModal={closeModal} refetch={refetch} />;
        break;
      case NotaryAppointmentModalEnum.RATINGS:
        ContentComponent = (
          <RatingModal
            callbacks={{ callbackOnSuccess: closeModal }}
            selectedAppointment={appointment}
            refetchTransactionData={refetch}
          />
        );
        break;
      case NotaryAppointmentModalEnum.VOTE_NOTARY:
        ContentComponent = (
          <UserRatingVoteModal
            closeModal={closeModal}
            ratedUser={appointment.notary}
            appointment={appointment}
            refetchTransactionData={refetch}
          />
        );
        break;
      case NotaryAppointmentModalEnum.VIEW_INFORMATION:
        ContentComponent = <NotaryModal notary={appointment.notary as INotary} />;
        break;
      case NotaryAppointmentModalEnum.ASSIGN_APPOINTMENT_REJECT:
        ContentComponent = (
          <NotaryRejectModal
            closeHandler={closeModal}
            rejectAppointmentClick={(message?: string) => {
              rejectAppointmentClick(ownedAssignment, message);
            }}
            negotiateAppointmentClick={(price: number, message?: string) => {
              handleNegotiateAppointment(ownedAssignment, price, message);
            }}
          />
        );
        break;
      default:
        break;
    }
    return ContentComponent;
  }, [modalType, appointment, currentUser]);

  const AppointmentActionButtons = useCallback(
    () => (
      <CardActionButton
        appointment={appointment}
        acceptAppointmentClick={acceptAppointmentClick}
        rejectAppointmentClick={openRejectNotaryDeal}
        cancelAppointmentClick={cancelAppointmentClick}
        viewRatingClick={viewRatingClick}
        completeAppointmentClick={completeAppointmentClick}
        markAppointmentUploadedClick={markAppointmentUploadedClick}
        markAppointmentMailedClick={markAppointmentMailedClick}
        uploadDocumentClick={uploadDocumentClick}
        assignNotaryClick={assignNotaryClick}
        votePartner={votePartner}
        viewInformation={viewInformation}
        refetch={refetch}
      />
    ),
    [appointment, generateShippingLabelLoading, currentUser.userFetchLoading],
  );

  return {
    modalType,
    Modal: (
      <>
        <SweetAlert
          show={modalType === NotaryAppointmentModalEnum.COMPLETE_APPOINTMENT}
          warning
          showCancel
          confirmBtnText='Mark Completed'
          confirmBtnBsStyle='info'
          cancelBtnText='Cancel'
          title='Mark this Appointment as Completed?'
          onConfirm={() => {
            markAppointmentAsCompleted(appointment);
          }}
          onCancel={closeModal}
          focusConfirmBtn
        />
        <SweetAlert
          customClass='mark-as-documents-scanned-modal'
          confirmBtnCssClass='confirm-btn'
          cancelBtnCssClass='cancel-btn'
          show={modalType === NotaryAppointmentModalEnum.UPLOAD_COMPLETE}
          warning
          showCancel
          confirmBtnText='Mark Scanned'
          confirmBtnBsStyle='info'
          cancelBtnText='Cancel'
          title='Mark this Appointment as Documents Scanned?'
          onConfirm={() => {
            confirmMarkAppointmentUploaded(appointment);
          }}
          onCancel={closeModal}
          focusConfirmBtn
        />
        <SweetAlert
          show={modalType === NotaryAppointmentModalEnum.MAIL_COMPLETE}
          warning
          showCancel
          confirmBtnText='Mark Mailed'
          confirmBtnBsStyle='info'
          cancelBtnText='Cancel'
          title='Mark this Appointment as Documents Mailed?'
          onConfirm={() => {
            confirmMarkAppointmentMailed(appointment);
          }}
          onCancel={closeModal}
          focusConfirmBtn
        />
        <DefaultModal props={modalProps}>{renderModalContent()}</DefaultModal>
      </>
    ),
    ModalContent: renderModalContent,
    closeModal,
    contactClick,
    viewRatingClick,
    shippingLabelClick: getShippingLabel,
    cancelAppointmentClick,
    acceptAppointmentClick,
    rejectAppointmentClick,
    appointmentCardClick,
    completeAppointmentClick,
    markAppointmentAsCompleted,
    markAppointmentUploadedClick,
    markAppointmentMailedClick,
    uploadDocumentClick,
    confirmMarkAppointmentMailed,
    confirmMarkAppointmentUploaded,
    getShippingLabel,
    AppointmentActionButtons,
    assignNotaryClick,
    generateShippingLabelLoading,
    openRejectNotaryDeal,
    viewInformation,
  };
};
