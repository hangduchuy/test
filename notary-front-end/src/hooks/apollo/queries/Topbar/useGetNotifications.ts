import { UseLazyQueryWrapperGenerator } from 'hooks/apollo/queryGenerator';
import { GET_NOTIFICATIONS } from 'services/graphql/queries/notification.query';

const QUERY = GET_NOTIFICATIONS;

type ReturnedDataType = any;

export const useLazyQueryGetNotifications = UseLazyQueryWrapperGenerator<ReturnedDataType>(QUERY);
