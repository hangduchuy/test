/* eslint-disable @typescript-eslint/explicit-module-boundary-types */
import { GET_COMPANY_BY_INVOICE } from 'services/graphql/queries/company.query';
import type { ICompany } from 'types/company';

import { UseQueryWrapperGenerator, UseTableWrapperGenerator } from '../../queryGenerator';

const QUERY = GET_COMPANY_BY_INVOICE;

type ReturnedQueryDataType = {
  findInvoiceCompanyEntity: { data: ICompany[] };
};

export const useQueryGetCompanyByInvoice = UseQueryWrapperGenerator<ReturnedQueryDataType>(QUERY);
export const useTableGetCompanyByInvoice = UseTableWrapperGenerator(QUERY, {
  defaultQueryProps: {
    fetchPolicy: 'cache-and-network',
  },
});
