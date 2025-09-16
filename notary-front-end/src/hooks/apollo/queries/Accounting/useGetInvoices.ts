import { UseTableWrapperGenerator } from 'hooks/apollo/queryGenerator';
import { GET_INVOICES } from 'services/graphql/queries/invoice.query';

const QUERY = GET_INVOICES;

export const useTableGetInvoices = UseTableWrapperGenerator(QUERY);
