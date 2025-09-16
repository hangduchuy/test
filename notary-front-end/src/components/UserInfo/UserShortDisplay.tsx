import { useMutation } from '@apollo/client';
import { Avatar } from 'antd';
import { TextOnlyStyled } from 'components/styled';
import FavoritesUserIcon from 'components/User/UserFavorites/FavoritesUserIcon';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import { useQueryGetWishList } from 'hooks/apollo/queries/Users/useGetWishList';
import debounce from 'lodash/debounce';
import React, { useCallback, useMemo } from 'react';
import { CANCEL_FAVORS_PARTNER, FAVORS_PARTNER } from 'services/graphql/mutations/userFavorite';
import type { IAppointment } from 'types/appointments';
import type { IUser } from 'types/user';
import { RoleEnum } from 'types/user';
import { defaultNotification, fastGetDefaultAvatarUrl, getFullName } from 'utils';

const UserShortDisplay: React.FC<{
  user: IUser;
  appointmentData?: IAppointment;
  hasFavorite?: boolean;
  onViewNotaryInformationClick?: (appointmentData: IAppointment) => void;
  hiddenAvatar?: boolean;
}> = ({ onViewNotaryInformationClick, appointmentData, user, hasFavorite, hiddenAvatar }) => {
  const { role } = useCurrentLoggedInUser();
  const isClient = role === RoleEnum.CLIENT;
  const { data, refetch } = useQueryGetWishList();
  const isFavored = useMemo(
    () => data?.findFavoriteUsers?.some((favoriteUser) => favoriteUser.favoredUser.id === user.id),
    [data],
  );
  const [favorsPartner] = useMutation(FAVORS_PARTNER);
  const [cancelFavorsPartner] = useMutation(CANCEL_FAVORS_PARTNER);
  const mutateFavoritePartner = (favoredUser: string) => {
    if (isFavored) {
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
      return;
    }
    favorsPartner({
      variables: {
        doc: { favoredUser },
      },
      onCompleted() {
        refetch();
        defaultNotification({ success: 'Add partner to your favorite list successfully!' });
      },
      onError(error) {
        console.log(error);
        defaultNotification({ failure: 'The process failed due to an error' });
      },
    });
  };

  const handleViewInforMation = () => {
    if (!appointmentData) return;
    onViewNotaryInformationClick?.(appointmentData);
  };
  const debouncedHandleFavoriteButtonClick = useCallback(
    debounce(() => {
      mutateFavoritePartner(user.id);
    }, 400),
    [isFavored],
  );

  return (
    <div className='flex items-center'>
      {!hiddenAvatar && (
        <span onClick={handleViewInforMation}>
          <Avatar
            className={onViewNotaryInformationClick ? 'hover:cursor-pointer' : ''}
            src={fastGetDefaultAvatarUrl(user)}
          />
        </span>
      )}
      <TextOnlyStyled
        onClick={handleViewInforMation}
        className={`gx-m-0 gx-pl-1 approved-notary-name ${
          onViewNotaryInformationClick && 'hover:text-primary-color cursor-pointer hover:opacity-70'
        }`}
        $color='#2A3037'>
        {getFullName(user)}
      </TextOnlyStyled>
      {hasFavorite && isClient && (
        <FavoritesUserIcon isFavored={isFavored} handleFavoriteButtonClick={debouncedHandleFavoriteButtonClick} />
      )}
    </div>
  );
};

export default React.memo(UserShortDisplay);
