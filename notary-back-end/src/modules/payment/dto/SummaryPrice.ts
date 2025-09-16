 
import { Field, ObjectType } from '@nestjs/graphql';

@ObjectType('SummaryPrice')
export default class SummaryPrice {
  constructor(totalClientFee: number, totalNotaryGet: number, totalClientPaid: number, totalNotaryPaid: number) {
    this.totalClientFee = totalClientFee || 0;
    this.totalClientPaid = totalClientPaid || 0;

    this.totalNotaryGet = totalNotaryGet || 0;
    this.totalNotaryPaid = totalNotaryPaid || 0;

    this.totalClientBalance = this.totalClientFee - this.totalClientPaid;
    this.totalNotaryBalance = this.totalNotaryGet - this.totalNotaryPaid;
  }

  @Field()
  totalClientFee: number;

  setTotalClientFee(totalClientFee: number): void {
    this.totalClientFee = totalClientFee;
    this.totalClientBalance = this.totalClientFee - this.totalClientPaid;
  }

  @Field()
  totalClientPaid: number;

  setTotalClientPaid(totalClientPaid: number): void {
    this.totalClientPaid = totalClientPaid;
    this.totalClientBalance = this.totalClientFee - this.totalClientPaid;
  }

  @Field()
  totalClientBalance: number;

  @Field()
  totalNotaryGet: number;

  setTotalNotaryGet(totalNotaryGet: number): void {
    this.totalNotaryGet = totalNotaryGet;
    this.totalNotaryBalance = this.totalNotaryGet - this.totalNotaryPaid;
  }

  @Field()
  totalNotaryPaid: number;

  setTotalNotaryPaid(totalNotaryPaid: number): void {
    this.totalNotaryPaid = totalNotaryPaid;
    this.totalNotaryBalance = this.totalNotaryGet - this.totalNotaryPaid;
  }

  @Field()
  totalNotaryBalance: number;
}
