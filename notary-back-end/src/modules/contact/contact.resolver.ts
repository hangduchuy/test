import { Resolver } from '@nestjs/graphql';

import AbstractResolverFactory from '../../common/abstract.resolver';
import ContactEntity from './contact.entity';
import ContactService from './contact.service';
import ContactArgs from './dto/ContactArgs';
import ContactInput from './dto/ContactInput';

@Resolver(() => ContactEntity)
export default class ContactResolver extends AbstractResolverFactory(ContactEntity, ContactArgs, ContactInput) {
  constructor(private readonly _contactService: ContactService) {
    super(_contactService);
  }
}
