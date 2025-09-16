/* eslint-disable @typescript-eslint/explicit-module-boundary-types */
import { GET_COMPANY_LOCATION } from 'services/graphql/queries/location.query';

import { UseInfiniteWrapperGenerator, UseManyWrapperGenerator, UseTableWrapperGenerator } from '../../queryGenerator';

const QUERY = GET_COMPANY_LOCATION;

export const useTableGetCompanyLocation = UseTableWrapperGenerator(QUERY);
export const useInfiniteGetCompanyLocation = UseInfiniteWrapperGenerator(QUERY);
export const useManyGetCompanyLocation = UseManyWrapperGenerator(QUERY);
