import { AbstractService } from '@common/abstract.service';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, UpdateResult } from 'typeorm';

import InvoiceDetailEntity from './invoiceDetail.entity';

@Injectable()
export default class InvoiceDetailService extends AbstractService<InvoiceDetailEntity> {
  constructor(
    @InjectRepository(InvoiceDetailEntity)
    public readonly invoiceDetailRepository: Repository<InvoiceDetailEntity>,
  ) {
    super(invoiceDetailRepository);
  }

  /**
   * get total fee of invoice
   * @param invoiceId string
   * @returns number
   */
  async getTotalInvoiceFee(invoiceId: string): Promise<number> {
    return parseInt(
      (
        await this.invoiceDetailRepository
          .createQueryBuilder('invoiceDetail')
          .select('SUM(invoiceDetail.fee)', 'sum')
          .where('invoiceDetail.invoice = :invoiceId', { invoiceId })
          .getRawOne()
      ).sum || 0,
      10,
    );
  }

  /**
   * This function used in case want to update many records with same condition (WHERE)
   * @param filter InvoiceDetailEntity
   * @param updatedDoc InvoiceDetailEntity
   * @returns UpdateResult
   */
  async updateManyEntityOneCondition(
    filter: InvoiceDetailEntity,
    updatedDoc: InvoiceDetailEntity,
  ): Promise<UpdateResult> {
    return this.invoiceDetailRepository.update(filter, updatedDoc);
  }
}
