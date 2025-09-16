import {
  UseLazyQueryWrapperGenerator,
  UseQueryWrapperGenerator,
  UseSingleWrapperGenerator,
} from 'hooks/apollo/queryGenerator';
import { GET_SINGLE_SIGNATORY, GET_SINGLE_USER } from 'services/graphql/queries/user.query';
import type { IContactType, IUser } from 'types/user';

const USER_QUERY = GET_SINGLE_USER;
const SIGNATORY_QUERY = GET_SINGLE_SIGNATORY;

type UserReturnedDataType = { findOneUserEntity: IUser };
type SignatoryReturnedDataType = {
  findOneSignatory: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    contacts: IContactType[];
  };
};

export const useQueryGetSingleUser = UseQueryWrapperGenerator<UserReturnedDataType>(USER_QUERY);
export const useSingleGetSingleUser = UseSingleWrapperGenerator(USER_QUERY);

export const useLazyGetSingleSignatory = UseLazyQueryWrapperGenerator<SignatoryReturnedDataType>(SIGNATORY_QUERY);
