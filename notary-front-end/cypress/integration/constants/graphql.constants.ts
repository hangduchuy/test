export enum EntityName {
  USER = 'User',
  NOTARY = 'Notary',
  APPOINTMENT = 'Appointment',
  RETURNED_DOCUMENT = 'ReturnedDocument',
  TRANSACTION = 'Transaction',
  SIGNATORY_USER = 'SignatoryUser',
  SERVICE_TYPE = 'ServiceType',
  TRANSACTION_TYPE = 'TransactionType',
  INVOICE = 'Invoice',
}

export type OperationType = {
  find: string;
  findOne: string;
  findById: string;
  findAndCount: string;
  create: string;
  createMany: string;
  update: string;
  updateMany: string;
  delete: string;
  deleteMany: string;
};

export const CommonOperationName = (entity: string): OperationType => ({
  find: `find${entity}Entity`,
  findOne: `findOne${entity}Entity`,
  findById: `findById${entity}Entity`,
  findAndCount: `findAndCount${entity}Entity`,
  create: `create${entity}Entity`,
  createMany: `createMany${entity}Entity`,
  update: `update${entity}Entity`,
  updateMany: `updateMany${entity}Entity`,
  delete: `delete${entity}Entity`,
  deleteMany: `deleteMany${entity}Entity`,
});
