import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import EmailEntity from './email.entity';
import EmailsResolver from './email.resolver';
import EmailService from './email.service';

@Module({
  imports: [TypeOrmModule.forFeature([EmailEntity])],
  exports: [EmailService],
  providers: [EmailService, EmailsResolver],
})
export class EmailModule {}
