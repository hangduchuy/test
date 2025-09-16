import { Catch } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { GqlExceptionFilter } from '@nestjs/graphql';
// import { STATUS_CODES } from 'http';
import { QueryFailedError } from 'typeorm';

// import { constraintErrors } from './constraint-errors';

@Catch(QueryFailedError)
export class QueryFailedFilter implements GqlExceptionFilter {
  constructor(public reflector: Reflector) {}

  catch(exception: any): void {
    // const gqlHost = GqlArgumentsHost.create(host);
    // const errorMessage = constraintErrors[exception.constraint];

    // const status =
    //   exception.constraint && exception.constraint.startsWith('UQ')
    //     ? HttpStatus.CONFLICT
    //     : HttpStatus.INTERNAL_SERVER_ERROR;

    if (exception.detail) {
      exception.message = exception.detail;
    }

    return exception;
  }
}
