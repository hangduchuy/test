import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import { isJWT } from 'class-validator';

@Injectable()
export class ParseJwtPipe implements PipeTransform {
  transform(token: string) {
    if (!isJWT(token)) {
      throw new BadRequestException('Token is invalid');
    }

    return token;
  }
}
