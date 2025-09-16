import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import omit from 'lodash/omit';
import { Repository } from 'typeorm';

import { AbstractService } from '../../common/abstract.service';
import TokenEntity from './token.entity';

@Injectable()
export default class TokenService extends AbstractService<TokenEntity> {
  constructor(
    @InjectRepository(TokenEntity)
    public readonly tokenRepository: Repository<TokenEntity>,
  ) {
    super(tokenRepository);
  }

  public async revokeOldTokens(userId: string): Promise<void> {
    const oldValidTokens = await this.find({ user: userId });

    if (oldValidTokens.length) {
      await this.tokenRepository.save(oldValidTokens.map((entity) => omit({ ...entity, expired: true }, 'dtoClass')));
    }
  }
}
