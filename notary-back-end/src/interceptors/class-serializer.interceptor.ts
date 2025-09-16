import { CallHandler, ClassSerializerInterceptor, ExecutionContext, Injectable } from '@nestjs/common';
import { GqlArgumentsHost, GqlContextType } from '@nestjs/graphql';
import { Observable } from 'rxjs';

@Injectable()
export default class MyClassSerializerInterceptor extends ClassSerializerInterceptor {
  constructor(protected readonly _reflector: any) {
    super(_reflector);
  }

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    if (context.getType() === 'http') {
      // do something that is only important in the context of regular HTTP requests (REST)
    } else if (context.getType() === 'rpc') {
      // do something that is only important in the context of Microservice requests
    } else if (context.getType<GqlContextType>() === 'graphql') {
      const newContext = GqlArgumentsHost?.create?.(context);
      const info = newContext?.getInfo();
      const op = info?.operation?.operation;
      if (op === 'subscription') {
        // Ignore
        return next.handle();
      }
    }

    return super.intercept(context, next);
  }
}
