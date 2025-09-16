import { useInfiniteGetCompanyLocation } from 'hooks/apollo/queries/Transactions/useGetCompanyLocation';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import get from 'lodash/get';
import { useEffect } from 'react';
import { useHistory, useParams } from 'react-router';
import type { ITransactionTypeByClientCompanyFragment } from 'services/graphql/_generated_/hooks-types';
import {
  useGetClientForTransactionDetailPageQuery,
  useGetDetailTransactionQuery,
} from 'services/graphql/_generated_/hooks-types';
import type { ILocation, ITransactionModalLocation } from 'types/location';
import { CompanyRoleEnum } from 'types/user';

import type { ITransactionForTransactionDetail } from '../types';

const useTransactionRelatedProps = (cloneTransactionId?: string) => {
  const history = useHistory();
  const params: Record<string, string> = useParams();
  const transactionIdFromParams = params?.id;
  const transactionId = transactionIdFromParams || cloneTransactionId || '';
  const { id: userId, companyRole, company } = useCurrentLoggedInUser();
  const companyId = get(company, 'id');

  const {
    data,
    loading: transactionLoading,
    refetch,
  } = useGetDetailTransactionQuery({
    skip: !transactionId,
    variables: {
      id: transactionId,
    },
  });

  const transactions = data?.getOneTransaction as ITransactionForTransactionDetail;

  const { data: userData, loading: userDataLoading } = useGetClientForTransactionDetailPageQuery({
    skip: !companyId || !userId,
    variables: {
      id: userId,
      companyId,
    },
  });

  const user = userData?.findOneUserEntity;

  const serviceTypesData = user?.company?.serviceTypes;
  const transactionTypesData = serviceTypesData?.reduce(
    (acc: ITransactionTypeByClientCompanyFragment[], service) => [...acc, ...service.transactionTypesByClientCompany],
    [],
  );

  const isRegularClient = companyRole === CompanyRoleEnum.REGULAR;

  const {
    data: locationsData,
    loading: locationLoading,
    fetchNextPageData,
  } = useInfiniteGetCompanyLocation<ILocation>({
    queryProps: {
      variables: {
        pagination: { take: 50 },
      },
      skip: isRegularClient,
    },
  });

  const userPermittedLocationsData = isRegularClient
    ? user?.usersLocations?.map((userLocation) => userLocation.location as ITransactionModalLocation)
    : locationsData;

  useEffect(() => {
    if (data && !userDataLoading) {
      refetch();
    }
  }, [history.location.pathname]);

  return {
    userPermittedLocationsData,
    transactionTypesData,
    transactionData: transactions,
    userDataLoading,
    transactionLoading,
    locationLoading,
    refetchTransactionData: refetch,
    transactionId: transactionIdFromParams,
    fetchNextPageLocationData: fetchNextPageData,
  };
};

export default useTransactionRelatedProps;
