import { UseQueryWrapperGenerator } from 'hooks/apollo/queryGenerator';
import { GET_USER_SERVICE_TYPE_AND_LOCATIONS } from 'services/graphql/queries/user.query';
import type { IUser } from 'types/user';

const QUERY = GET_USER_SERVICE_TYPE_AND_LOCATIONS;

type ReturnedDataType = { findOneUserEntity: IUser };
export const useQueryGetUserServiceTypeAndLocations = UseQueryWrapperGenerator<ReturnedDataType>(QUERY);
