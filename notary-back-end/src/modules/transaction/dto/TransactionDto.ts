'use strict';

import { TransactionStatusEnum } from '@common/constants/transaction.constant';
import { AbstractDto } from '@common/dto/AbstractDto';
import { IAddress } from '@interfaces/IAddress';
import { IFedExShippingAccount } from '@interfaces/IFedEx';
import DocumentDto from '@modules/document/dto/DocumentDto';
import PriceDto from '@modules/price/dto/PriceDto';
import { UserDto } from '@modules/user/dto/UserDto';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import TransactionEntity from '../transaction.entity';

export default class TransactionDto extends AbstractDto {
  @ApiProperty({ enum: TransactionStatusEnum })
  status: TransactionStatusEnum;

  @ApiProperty()
  reference: string;

  @ApiProperty()
  description: string;

  @ApiProperty({ type: [UserDto] })
  assigners: UserDto[];

  @ApiProperty()
  createdBy: unknown;

  @ApiPropertyOptional()
  isPaid: boolean;

  @ApiPropertyOptional()
  transactionType: string;

  documents: DocumentDto[];

  location: unknown;

  requiredScanDoc: boolean;

  returnShippingAddress: IAddress;

  returnShippingNumber: string;

  returnShippingAccount: IFedExShippingAccount;

  @ApiProperty({ type: PriceDto })
  price: PriceDto;

  constructor(transaction: TransactionEntity) {
    super(transaction);

    this.status = transaction.status;
    this.reference = transaction.reference;
    this.description = transaction.description;
    this.assigners = Array.isArray(transaction.assigners) ? transaction.assigners : ([] as any);
    this.createdBy = transaction.createdBy;
    this.isPaid = transaction.isPaid;
    this.transactionType = transaction.transactionType;
    this.documents = transaction.documents;
    this.location = transaction.location;
    this.requiredScanDoc = transaction.requiredScanDoc;
    this.returnShippingAddress = transaction.returnShippingAddress;
    this.returnShippingNumber = transaction.returnShippingNumber;
    this.returnShippingAccount = transaction.returnShippingAccount;
    this.price = transaction.price;
  }
}
