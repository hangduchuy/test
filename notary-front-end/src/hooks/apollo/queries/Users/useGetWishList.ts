import { UseQueryWrapperGenerator } from 'hooks/apollo/queryGenerator';
import { GET_WISH_LIST } from 'services/graphql/queries/userFavorite.query';
import type { IUserFavorite } from 'types/userFavorite';

const QUERY = GET_WISH_LIST;

type ReturnedDataType = { findFavoriteUsers: IUserFavorite[] };

export const useQueryGetWishList = UseQueryWrapperGenerator<ReturnedDataType>(QUERY);
