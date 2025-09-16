import AccountingPageContainer from 'components/AccountingPageContainer';
import CircularProgress from 'components/CircularProgress';
import { useQueryGetCompanyByInvoice } from 'hooks/apollo/queries/Accounting/useGetCompanyByInvoice';
import { useQueryGetNotaryUsersByInvoice } from 'hooks/apollo/queries/Accounting/useGetNotaryUsersByInvoice';
import isEmpty from 'lodash/isEmpty';
import React, { useMemo } from 'react';
import { useParams } from 'react-router';

import ClientInfoSummary from './components/ClientInfoSummary';
import ClientInvoiceTable from './components/ClientInvoiceTable';
import Filter from './components/Filter';
import NotaryInfoSummary from './components/NotaryInfoSummary';
import NotaryPaymentTable from './components/NotaryPaymentTable';

const AccountingDetail: React.FC = () => {
  const params: Record<string, string> = useParams();
  const { id: targetId, type } = params || {};

  const {
    data: notaryFromQuery,
    refetch: refetchNotary,
    loading: notaryLoading,
  } = useQueryGetNotaryUsersByInvoice({
    variables: { id: targetId },
    skip: type !== 'notary',
  });
  const {
    data: companyFromQuery,
    refetch: refetchCompany,
    loading: companyLoading,
  } = useQueryGetCompanyByInvoice({
    variables: { id: targetId },
    skip: type !== 'company',
  });

  const notaryData = useMemo(() => notaryFromQuery?.findInvoiceUserEntity?.data?.[0], [notaryFromQuery]);
  const companyData = useMemo(() => companyFromQuery?.findInvoiceCompanyEntity?.data?.[0], [companyFromQuery]);

  const loading = notaryLoading || companyLoading;

  const refetchDataWhenGenerateInvoice = () => {
    if (notaryData && !isEmpty(notaryData)) refetchNotary();
    else if (companyData && !isEmpty(companyData)) refetchCompany();
  };

  const HeaderBelowComponent = useMemo(() => {
    if (notaryData) return NotaryInfoSummary;
    if (companyData) return ClientInfoSummary;
    return null;
  }, [notaryData, companyData, refetchDataWhenGenerateInvoice]);

  return (
    <AccountingPageContainer
      headerBelow={
        loading ? undefined : (
          <div>
            {HeaderBelowComponent && (
              <div className='accounting-detail-container'>
                <HeaderBelowComponent
                  refetchInvoice={refetchDataWhenGenerateInvoice}
                  userData={notaryData}
                  companyData={companyData}
                  className='header-section'
                />
              </div>
            )}
            <div className='accounting-page-container'>
              <div className='search-filter-container'>
                <Filter />
              </div>
            </div>
          </div>
        )
      }>
      {loading && <CircularProgress />}
      {!loading && (
        <div className='accounting-detail-container p-4 sm:p-0'>
          {!!companyData && (
            <ClientInvoiceTable
              refetchUserData={refetchDataWhenGenerateInvoice}
              loading={loading}
              companyData={companyData}
            />
          )}
          {!!notaryData && (
            <NotaryPaymentTable
              refetchUserData={refetchDataWhenGenerateInvoice}
              loading={loading}
              userData={notaryData}
            />
          )}
        </div>
      )}
    </AccountingPageContainer>
  );
};

export default React.memo(AccountingDetail);
