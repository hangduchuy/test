import { useMutation } from '@apollo/client';
import { Avatar, Col, Row } from 'antd';
import type { ColumnsType } from 'antd/lib/table';
import DefaultModal from 'components/common/DefaultModal';
import { TextOnlyStyled } from 'components/styled';
import Table from 'components/Table';
import deviceSizes from 'constants/deviceSizes';
import { useQueryGetWishList } from 'hooks/apollo/queries/Users/useGetWishList';
import useWindowSize from 'hooks/useWindowSize';
import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CANCEL_FAVORS_PARTNER } from 'services/graphql/mutations/userFavorite';
import { MobileTableType } from 'types/table';
import type { IUser } from 'types/user';
import type { IUserFavorite } from 'types/userFavorite';
import { defaultNotification, fastGetDefaultAvatarUrl, getFullName } from 'utils';

import UserRatingViewModal from '../UserRating/components/modal/UserRatingViewModal';
import FavoritesUserIcon from './FavoritesUserIcon';

type IUserFavoriteColumn = {
  key?: string;
  user?: IUser;
  action?: {
    favoredUser: IUser;
  };
};
const UserFavoriteTable: React.FC = () => {
  const [selectedUser, setSelectedUser] = useState<IUser>();

  const { t } = useTranslation();

  const mobileThreshold = deviceSizes.numbers.md;
  const { isMobile } = useWindowSize(mobileThreshold);
  const { data, refetch } = useQueryGetWishList();
  const [cancelFavorsPartner] = useMutation(CANCEL_FAVORS_PARTNER);

  const mutateFavoritePartner = (favoredUser: string) => {
    cancelFavorsPartner({
      variables: {
        favoredUser,
      },
      onCompleted() {
        refetch();
        defaultNotification({ success: 'Remove partner from your favorite list successfully!' });
      },
      onError(error) {
        console.log(error);
        defaultNotification({ failure: 'The process failed due to an error' });
      },
    });
  };
  const closeModal = () => {
    setSelectedUser(undefined);
  };
  const userFavoriteColumns: ColumnsType<IUserFavoriteColumn> = useMemo(
    () => [
      {
        title: 'Notary',
        dataIndex: 'user',
        render: (user: IUser) => (
          <div
            className='gx-d-flex gx-align-items-center hover:text-primary-color cursor-pointer'
            onClick={() => {
              setSelectedUser(user);
            }}>
            <Avatar src={fastGetDefaultAvatarUrl(user)} className='gx-mr-2' />
            <div style={{ flex: '1' }} className='gx-font-weight-medium'>
              {getFullName(user) || 'None'}
            </div>
          </div>
        ),
      },
      {
        title: '',
        dataIndex: 'action',
        render: (action: { favoredUser: IUser }) =>
          isMobile ? (
            <TextOnlyStyled
              className='gx-text-center justify-items-center hover:cursor-pointer'
              onClick={() => {
                mutateFavoritePartner(action.favoredUser.id);
              }}>
              Remove from list
            </TextOnlyStyled>
          ) : (
            <div
              className='text-primary-color items-center justify-center text-center hover:cursor-pointer'
              style={{ display: 'flex' }}>
              <FavoritesUserIcon
                isFavored={!!data}
                handleFavoriteButtonClick={() => {
                  mutateFavoritePartner(action.favoredUser.id);
                }}
              />
              {/* <span className='ml-2'>Favorite</span> */}
            </div>
          ),
      },
    ],
    [data],
  );
  const dataSource = useMemo(
    () =>
      data?.findFavoriteUsers.map((favorite: IUserFavorite) => ({
        key: favorite.favoredUser.id,
        user: favorite.favoredUser,
        action: {
          favoredUser: favorite.favoredUser,
        },
      })),
    [data],
  );
  return (
    <>
      {selectedUser && (
        <DefaultModal
          props={{
            width: isMobile ? 300 : 600,
            style: { maxWidth: '100%', padding: 0 },
            visible: !!selectedUser,
            title: t('rating.viewInformation'),
            onCancel: closeModal,
          }}>
          <UserRatingViewModal ratedUser={selectedUser} />
        </DefaultModal>
      )}

      <Row className='gx-m-0 gx-p-0'>
        <Col span={24}>
          <Table
            className='gx-table-responsive gx-table-no-bordered'
            mobileDesignType={MobileTableType.RESPONSIVE_TABLE}
            columns={userFavoriteColumns}
            dataSource={dataSource}
            widthThreshold={575}
            pagination={false}
          />
        </Col>
      </Row>
    </>
  );
};

export default React.memo(UserFavoriteTable);
