import DefaultModal from 'components/common/DefaultModal';
import NotaryModal from 'components/NotaryModal';
import deviceSizes from 'constants/deviceSizes';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import useWindowSize from 'hooks/useWindowSize';
import React from 'react';
import { useTranslation } from 'react-i18next';
import type { IAppointmentState } from 'types/appointments';
import type { GeneralFunction } from 'types/common';
import type { ModalType } from 'types/transaction';
import { ModalTypeEnum } from 'types/transaction';
import type { INotary } from 'types/user';
import { RoleEnum } from 'types/user';

import UserRatingVoteModal from './components/modal/UserRatingVoteModal';

const UserRatingMainModal: React.FC<{
  modalType?: ModalType;
  selectedAppointment?: IAppointmentState;
  closeModal: GeneralFunction;
  refetchTransactionData?: GeneralFunction;
}> = ({ selectedAppointment, modalType, closeModal, refetchTransactionData }) => {
  const { t } = useTranslation();

  const user = useCurrentLoggedInUser();
  const userRole = user?.role;
  const mobileThreshold = deviceSizes.numbers.md;
  const { isMobile } = useWindowSize(mobileThreshold);
  if (!selectedAppointment?.notary) return null;
  const isVoted = selectedAppointment?.ratings?.some((userRating) => userRating?.raterUser.id === user?.id);
  const isValidToRate = userRole !== RoleEnum.NOTARY && selectedAppointment?.ratings && !isVoted;
  return (
    <>
      {isValidToRate && (
        <DefaultModal
          props={{
            width: isMobile ? 300 : 800,
            style: { maxWidth: '100%', padding: 0 },
            visible: modalType === ModalTypeEnum.VOTE_USER,
            title: t('rating.rateModelTitle'),
            onCancel: closeModal,
          }}>
          <UserRatingVoteModal
            ratedUser={selectedAppointment.notary}
            appointment={selectedAppointment}
            closeModal={closeModal}
            refetchTransactionData={refetchTransactionData}
          />
        </DefaultModal>
      )}
      <DefaultModal
        props={{
          width: isMobile ? 600 : 1000,
          style: { maxWidth: '100%', padding: 0 },
          visible: modalType === ModalTypeEnum.VIEW_INFORMATION,
          onCancel: closeModal,
        }}>
        {/* <UserRatingViewModal ratedUser={selectedAppointment.notary} />  */}
        <NotaryModal notary={selectedAppointment.notary as INotary} />
      </DefaultModal>
    </>
  );
};

export default React.memo(UserRatingMainModal);
