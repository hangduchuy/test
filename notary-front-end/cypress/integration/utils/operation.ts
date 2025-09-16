import { CommonOperationName, EntityName, OperationType } from '../constants/graphql.constants';

export default class Operation {
  static transaction: OperationType = CommonOperationName(EntityName.TRANSACTION);

  static appointment: OperationType = CommonOperationName(EntityName.APPOINTMENT);

  static transactionType: OperationType = CommonOperationName(EntityName.TRANSACTION_TYPE);

  static serviceType: OperationType = CommonOperationName(EntityName.SERVICE_TYPE);

  static user: OperationType = CommonOperationName(EntityName.USER);

  static signatoryUser: OperationType = CommonOperationName(EntityName.SIGNATORY_USER);

  static notary: OperationType = CommonOperationName(EntityName.NOTARY);

  static invoice: OperationType = CommonOperationName(EntityName.INVOICE);
}
