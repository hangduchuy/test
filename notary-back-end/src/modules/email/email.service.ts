import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { AbstractService } from '../../common/abstract.service';
import EmailEntity from './email.entity';

@Injectable()
export default class EmailService extends AbstractService<EmailEntity> {
  constructor(
    @InjectRepository(EmailEntity)
    public readonly emailRepository: Repository<EmailEntity>,
  ) {
    super(emailRepository);
  }
}
