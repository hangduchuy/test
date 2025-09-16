import { useSelector } from 'react-redux';
import UserSelectors from 'redux/user/user.selectors';
import type { GeneralFunction } from 'types/common';
import type { IUser } from 'types/user';

import { useSingleGetSingleUser } from './Users/useGetSingleUser';

const useCurrentLoggedInUser = (props?: Partial<{ getNew: boolean; cache: string }>) => {
  const getNew = props?.getNew;
  const cache = props?.cache;
  const userFromRedux = useSelector(UserSelectors.selectUser);
  const userId = userFromRedux.id;
  const { content, loading, refetch } = useSingleGetSingleUser<IUser>({
    variables: { id: userId },
    fetchPolicy: cache || getNew ? 'cache-and-network' : 'cache-first',
    skip: !userId,
  });

  const baseContent = { userFetchLoading: loading, id: userId, refetchCurrentLoggedInUser: refetch };
  return { ...(content || {}), ...baseContent } as IUser & {
    userFetchLoading: boolean;
    refetchCurrentLoggedInUser: GeneralFunction;
  };
};

export default useCurrentLoggedInUser;
