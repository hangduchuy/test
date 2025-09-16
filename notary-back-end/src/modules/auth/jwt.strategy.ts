import { validateExtraAuthCondition } from '@common/utils/auth.utils';
import { getRequestContext } from '@common/utils/request-context';
import { UserEntity } from '@modules/user/user.entity';
import { UserService } from '@modules/user/user.service';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { MyConfigService } from 'src/myConfigService/myConfig.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly myConfigService: MyConfigService,
    public readonly userService: UserService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: myConfigService.data.jwt.secret,
    });
  }

  async validate({ iat, exp, id: userId }: { iat: number; exp: number; id: string }): Promise<UserEntity> {
    const timeDiff = exp - iat;
    if (timeDiff <= 0) {
      throw new UnauthorizedException();
    }

    //TODO: Clean this logic, only get needed data
    const { entityAlias } = this.userService;
    // Check if the request URL includes 'notarizeme.com'
    const requestUrl = getRequestContext()?.url ?? '';
    let user: UserEntity | undefined;

    if (requestUrl.includes('notarizeme.com')) {
      // Use the simpler query if the URL includes 'notarizeme.com'
      user = await this.userService
        .createQueryBuilder(entityAlias)
        .leftJoinAndSelect(`${entityAlias}.userToLocations`, 'userToLocation')
        .where(`${entityAlias}.id = :userId`, { userId })
        .getOne();
    } else {
      // Use the more complex query otherwise
      user = await this.userService
        .createQueryBuilder(entityAlias)
        .leftJoinAndSelect(`${entityAlias}.userToLocations`, 'userToLocation')
        .leftJoinAndSelect(`${entityAlias}.avatar`, 'avatar')
        .leftJoinAndSelect(`${entityAlias}.contacts`, 'contacts')
        .leftJoinAndSelect(`${entityAlias}.company`, 'company')
        .leftJoinAndSelect('company.avatar', 'companyAvatar')
        .leftJoinAndSelect(`${entityAlias}.otherEmails`, 'otherEmails')
        .leftJoinAndSelect(`${entityAlias}.documents`, 'documents')
        .leftJoinAndSelect('documents.files', 'documentsFiles')
        .leftJoinAndSelect(`${entityAlias}.notaryServiceTypes`, 'notaryServiceTypes')
        .leftJoinAndSelect(`${entityAlias}.availability`, 'availability')
        .where(`${entityAlias}.id = :userId`, { userId })
        .getOne();
    }

    if (!user) {
      throw new UnauthorizedException();
    }

    validateExtraAuthCondition(user);

    return user;
  }
}
