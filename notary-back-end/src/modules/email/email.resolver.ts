import { Resolver } from '@nestjs/graphql';

import AbstractResolverFactory from '../../common/abstract.resolver';
import EmailArgs from './dto/EmailArgs';
import EmailInput from './dto/EmailInput';
import EmailEntity from './email.entity';
import EmailService from './email.service';

@Resolver(() => EmailEntity)
export default class EmailsResolver extends AbstractResolverFactory(EmailEntity, EmailArgs, EmailInput) {
  constructor(private readonly _emailService: EmailService) {
    super(_emailService);
  }
}
