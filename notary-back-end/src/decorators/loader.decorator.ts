import type { IDataLoaders } from '@common/types';
import type { ExecutionContext } from '@nestjs/common';
import { createParamDecorator } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';

export const Loaders = createParamDecorator((data: unknown, ctx: ExecutionContext): IDataLoaders => {
  const gqlContext = GqlExecutionContext.create(ctx).getContext();
  return gqlContext.loaders as IDataLoaders;
});
