import { Avatar, Col, Row } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import DefaultModal from 'components/common/DefaultModal';
import { TextOnlyStyled } from 'components/styled';
import Table from 'components/Table';
import deviceSizes from 'constants/deviceSizes';
import useWindowSize from 'hooks/useWindowSize';
import React, { memo, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AppointmentStatus } from 'services/graphql/_generated_/hooks-types';
import type { IAppointmentState } from 'types/appointments';
import type { GeneralFunction, ICommonCallbackPayload } from 'types/common';
import { MobileTableType } from 'types/table';
import type { IFileType, IUser } from 'types/user';
import type { RatingModalType } from 'types/userRating';
import { RatingModalEnum } from 'types/userRating';
import { fastGetDefaultAvatarUrl, getFullName } from 'utils';

import UserRatingViewModal from './modal/UserRatingViewModal';
import UserRatingVoteModal from './modal/UserRatingVoteModal';

interface IUserRatingColumn {
  key?: string;
  detail?: {
    id: string;
    avatar: string | IFileType;
    name: string;
  };
  action?: {
    ratedUser: IUser;
  };
}
const RatingModal: React.FC<{
  selectedAppointment?: IAppointmentState;
  refetchTransactionData?: GeneralFunction;
  callbacks?: ICommonCallbackPayload;
}> = ({ selectedAppointment, refetchTransactionData }) => {
  const [modalType, setModalType] = useState<RatingModalType | undefined>();
  const [userRatingSelected, setUserRatingSelected] = useState<IUser | undefined>();

  const { t } = useTranslation();
  const mobileThreshold = deviceSizes.numbers.md;
  const { isMobile } = useWindowSize(mobileThreshold);

  const handleRateClick = (ratedUser: IUser) => {
    setModalType(RatingModalEnum.VOTE_USER);
    setUserRatingSelected(ratedUser);
  };
  const handleViewRatingClick = (id: string) => {
    setModalType(RatingModalEnum.VIEW_INFORMATION);
    const ratedUser = selectedAppointment?.transaction?.assigners.find((user) => user.id === id);
    setUserRatingSelected(ratedUser);
  };
  const closeModal = () => {
    setModalType(undefined);
    setUserRatingSelected(undefined);
  };
  const appointmentCompleted = selectedAppointment?.status === AppointmentStatus.COMPLETED;
  const userColumns: ColumnsType<IUserRatingColumn> = useMemo(
    () => [
      {
        title: 'Full Name',
        dataIndex: 'detail',
        render: (detail: { avatar: string; name: string; id: string }) => (
          <div
            className='gx-d-flex gx-align-items-center hover:text-primary-color cursor-pointer'
            onClick={() => handleViewRatingClick(detail.id)}>
            <Avatar src={detail.avatar} className='gx-mr-2' />
            <div style={{ flex: '1' }} className='gx-font-weight-medium'>
              {detail.name}
            </div>
          </div>
        ),
      },
      {
        title: '',
        dataIndex: 'action',
        render: (action: { ratedUser: IUser }) => {
          const isValidToRate = !selectedAppointment?.ratings?.some(
            (userRating) => userRating.ratedUser.id === action.ratedUser.id,
          );
          return isValidToRate ? (
            <TextOnlyStyled
              className='gx-text-center rate-button justify-items-center hover:cursor-pointer'
              style={{ ...(!appointmentCompleted && { color: 'GrayText', cursor: 'default' }) }}
              onClick={() => appointmentCompleted && handleRateClick(action.ratedUser)}>
              Rate
            </TextOnlyStyled>
          ) : (
            <TextOnlyStyled className='gx-text-center justify-items-center' style={{ color: 'GrayText' }}>
              Rated
            </TextOnlyStyled>
          );
        },
      },
    ],
    [selectedAppointment],
  );
  const dataSource = useMemo(
    () =>
      selectedAppointment?.transaction?.assigners.map((user: IUser) => ({
        key: user.id,
        detail: {
          id: user.id,
          name: getFullName(user) || 'None',
          avatar: fastGetDefaultAvatarUrl(user),
        },
        action: {
          ratedUser: user,
        },
      })),
    [selectedAppointment],
  );
  return (
    <>
      {selectedAppointment && userRatingSelected && (
        <>
          {appointmentCompleted && (
            <DefaultModal
              props={{
                width: isMobile ? 300 : 600,
                style: { maxWidth: '100%', padding: 0 },
                visible: modalType === RatingModalEnum.VOTE_USER,
                title: t('rating.rateModelTitle'),
                destroyOnClose: true,
                maskClosable: true,
                onCancel: closeModal,
              }}>
              <UserRatingVoteModal
                ratedUser={userRatingSelected}
                appointment={selectedAppointment}
                closeModal={closeModal}
                refetchTransactionData={refetchTransactionData}
              />
            </DefaultModal>
          )}
          <DefaultModal
            props={{
              width: isMobile ? 300 : 600,
              style: { maxWidth: '100%', padding: 0 },
              visible: modalType === RatingModalEnum.VIEW_INFORMATION,
              title: t('rating.viewInformation'),
              onCancel: closeModal,
            }}>
            <UserRatingViewModal ratedUser={userRatingSelected} />
          </DefaultModal>
        </>
      )}

      <Row className='gx-m-0 gx-p-0'>
        <Col span={24}>
          <Table
            className='gx-table-responsive gx-table-no-bordered'
            mobileDesignType={MobileTableType.RESPONSIVE_TABLE}
            columns={userColumns}
            dataSource={dataSource}
            widthThreshold={575}
            pagination={false}
          />
        </Col>
      </Row>
    </>
  );
};

export default memo(RatingModal);
