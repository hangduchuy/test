import type { CommonException } from '@common/errors/common.exception';
import type { GraphQLFormattedError } from 'graphql';

export const generateException = (entity: string, errorType: CommonException | string): string =>
  `${entity} ${errorType}`;

export const formatError = (error: GraphQLFormattedError): GraphQLFormattedError => {
  const { originalError } = error.extensions as {
    originalError: GraphQLFormattedError;
  };

  return (
    originalError || {
      message: error.message,
      code: error.extensions?.code,
    }
  );
};
