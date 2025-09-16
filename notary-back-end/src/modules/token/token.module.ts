import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import TokenEntity from './token.entity';
import TokenService from './token.service';

@Module({
  imports: [TypeOrmModule.forFeature([TokenEntity])],
  exports: [TokenService],
  providers: [TokenService],
})
export default class TokenModule {}
