import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import DataLoader from 'dataloader';
import { In, Repository } from 'typeorm';

import { AbstractService } from '../../common/abstract.service';
import ContactEntity from './contact.entity';

@Injectable()
export default class ContactService extends AbstractService<ContactEntity> {
  constructor(
    @InjectRepository(ContactEntity)
    public readonly contactRepository: Repository<ContactEntity>,
  ) {
    super(contactRepository);
  }

  async getByUserIds(userIds: string[]): Promise<ContactEntity[][]> {
    const contacts = await this.find({
      userId: In(userIds),
    });

    return userIds.map((userId) => contacts.filter((contact) => contact.userId === userId));
  }

  createLoader() {
    return {
      getByUserIds: new DataLoader((userIds: string[]) => this.getByUserIds(userIds)),
    };
  }
}
