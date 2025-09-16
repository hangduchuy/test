import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Request, Response } from 'express';
import { Observable } from 'rxjs';
import { MyConfigService } from 'src/myConfigService/myConfig.service';

// This should be used as guard class

@Injectable()
export default class LoggerGuard implements CanActivate {
  constructor(private myConfigService: MyConfigService) {}

  canActivate(context: ExecutionContext): boolean | Promise<boolean> | Observable<boolean> {
    const req = context.switchToHttp().getRequest<Request>();
    const res = context.switchToHttp().getResponse<Response>();

    if (req.path.split('/').pop() === 'document-log') {
      return true;
    }

    const canActivate =
      (req?.query?.username === this.myConfigService.data.logger.username &&
        req?.query?.password === this.myConfigService.data.logger.password) ||
      false;

    if (!canActivate) {
      res.status(401);
    }

    return canActivate;
  }
}
