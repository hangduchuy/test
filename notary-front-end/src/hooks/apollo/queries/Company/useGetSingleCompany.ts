import { UseQueryWrapperGenerator } from 'hooks/apollo/queryGenerator';
import { GET_SINGLE_COMPANY } from 'services/graphql/queries/company.query';
import type { ICompany } from 'types/company';

const QUERY = GET_SINGLE_COMPANY;

type ReturnedDataType = { findOneCompanyEntity: ICompany };
export const useQueryGetSingleCompany = UseQueryWrapperGenerator<ReturnedDataType>(QUERY);
