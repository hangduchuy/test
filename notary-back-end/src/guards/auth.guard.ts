import { TokenType } from '@common/constants/token.constant';
import { CommonException } from '@common/errors';
import { IS_PUBLIC_KEY } from '@decorators/public.decorator';
import { IAuthToken } from '@interfaces/IAuthToken';
import { ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { GqlExecutionContext } from '@nestjs/graphql';
import { JwtService } from '@nestjs/jwt';
import { AuthGuard as NestAuthGuard } from '@nestjs/passport';
import { ExtractJwt } from 'passport-jwt';
import { Observable } from 'rxjs';
import { MyConfigService } from 'src/myConfigService/myConfig.service';

// This should be used as guard class

export const AuthGuard = NestAuthGuard('jwt');

@Injectable()
export default class GqlAuthGuard extends AuthGuard {
  constructor(
    private myConfigService: MyConfigService,
    private _jwtService: JwtService,
    private readonly _reflector: Reflector,
  ) {
    super();
  }

  canActivate(context: ExecutionContext): boolean | Promise<boolean> | Observable<boolean> {
    const isPublic = this._reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const req = this.getRequest(context);

    try {
      const accessToken = ExtractJwt.fromAuthHeaderAsBearerToken()(req);
      if (!accessToken) {
        throw new UnauthorizedException();
      }
      // validate access token
      const payload = this._jwtService.verify<IAuthToken>(accessToken, {
        secret: this.myConfigService.data.jwt.secret,
      });
      if (payload.type !== TokenType.ACCESS) {
        throw new UnauthorizedException("Use token with type 'ACCESS_TOKEN'");
      }
    } catch (_err) {
      throw new UnauthorizedException('Token expired');
    }

    return super.canActivate(context);
  }

  getRequest(context: ExecutionContext) {
    const ctx = GqlExecutionContext.create(context);
    const { req } = ctx.getContext();

    const isSubscription = !!req.connectionParams || !!req.subscriptions;
    if (isSubscription) {
      // Add token for subscription
      const authorization = req.connectionParams?.Authorization || req.connectionParams?.authorization;

      if (!authorization) {
        throw new UnauthorizedException(CommonException.WS_UNAUTHENTICATED);
      }

      req.headers = {
        ...req.headers,
        authorization,
      };
    }

    return req;
  }
}
