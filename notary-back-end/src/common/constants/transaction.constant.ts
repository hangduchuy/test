 
import type TransactionArgs from '@modules/transaction/dto/TransactionArgs';
import type { FindConditions, FindOneOptions } from 'typeorm';
import { snakeCase } from 'typeorm/util/StringUtils';

import type Order from './order.constant';

export enum TransactionStatusEnum {
  ACTIVE = 'ACTIVE',
  CLOSED = 'CLOSED',
  CANCELLED = 'CANCELLED',
  MATCHED = 'MATCHED',
  COMPLETED = 'COMPLETED',
}

export enum SignatoryType {
  BUYER = 'BUYER',
  SELLER = 'SELLER',
}

export enum ScheduledNotaryType {
  IN_PERSON = 'IN_PERSON',
  RON = 'RON', // run on network
}

export const DEFAULT_TRANSACTION_APPOINTMENT_DURATION = 60 * 60; // 1hour (in sec)

export const transactionBaseSQL = `
SELECT 
  {{select}}
  {{count}}
FROM "transactions" "transaction"

{{joinSum}}

{{joinCreatedBy}}

{{joinAppointment}}

{{joinAssigners}}

WHERE "transaction"."deleted_at" IS NULL
{{query}}
{{filters}}
{{companyFilter}}
{{withoutNotary}}
{{filterMultipleAssignersCreatedBy}}
{{filterMultipleAssigners}}
{{filterMultipleCreatedBy}}
{{filterLocations}}

{{orderSum}}
{{orderCreatedBy}}
{{orderCommon}}

{{take}}
{{skip}}
`;

export const transactionSubSQLs = {
  // ================== COMMON ===================
  select: `
  "transaction"."id" AS "id",
  "transaction"."status" AS "status",
  "transaction"."created_at" AS "createdAt",
  "transaction"."updated_at" AS "updatedAt",
  "transaction"."deleted_at" AS "deletedAt",
  "transaction"."reference" AS "reference",
  "transaction"."description" AS "description",
  "transaction"."created_by_id" AS "createdBy",
  "transaction"."is_paid" AS "isPaid",
  "transaction"."transaction_type_id" AS "transactionType",
  "transaction"."location_id" AS "location",
  "transaction"."required_scan_doc" AS "requiredScanDoc",
  "transaction"."return_shipping_address" AS "returnShippingAddress"
  `,
  count: `
  COUNT(DISTINCT "transaction"."id") AS "cnt"
  `,
  orderCommon: (attribute: string, order: Order): string => `
  ORDER BY "transaction"."${snakeCase(attribute)}" IS NULL, "transaction"."${snakeCase(attribute)}" ${order}
  `, // NULL last
  filter: (attribute: string, value: any, equation: '=' | '!='): string => {
    let column = snakeCase(attribute);
    if (attribute === 'location') {
      column = 'location_id';
    }
    if (attribute === 'transactionType') {
      column = 'transaction_type_id';
    }
    return `
    AND "transaction"."${column}" ${equation} ${typeof value === 'string' ? "'" : ''}${value as string}${
      typeof value === 'string' ? "'" : ''
    }`;
  },
  take: (takeValue: number): string => `
  LIMIT ${takeValue}
  `,
  skip: (skipValue: number): string => `
  OFFSET ${skipValue}
  `,

  // ================== SUM FEE ===================
  joinSum: `
  LEFT JOIN
  (SELECT 
    "appointment"."transaction_id",
    SUM("appointment"."client_in_person_fee") AS "sum"
  FROM "appointments" "appointment"
  WHERE "appointment"."deleted_at" IS NULL
  GROUP BY "appointment"."transaction_id") AS "sum_table"
  ON "sum_table"."transaction_id" = "transaction"."id"`,
  orderSum: (order: Order): string => `
  ORDER BY "sum_table"."sum" IS NULL, "sum" ${order}
  `, // NULL last

  // ================== ASSIGNER ===============
  joinAssigners: `
  LEFT JOIN (SELECT * 
    FROM users
    INNER JOIN transactions_assigners ON users.id = transactions_assigners.users_id AND users.deleted_at IS NULL) assigner
  ON assigner.transactions_id = "transaction"."id"
  `,
  orderAssigners: (order: Order): string => `
  ORDER BY "assigner"."first_name" || '' || "assigner"."last_name" IS NULL, "assigner"."first_name" || '' || "assigner"."last_name" ${order}
  `, // NULL last
  filterMultipleAssigners: (assigners: string[]): string => `
  AND assigner.id In('${assigners.join("','")}')
  `,

  // ================== CREATED BY ===============
  joinCreatedBy: `
  INNER JOIN "users" "createdBy"
    ON "createdBy"."id"="transaction"."created_by_id" AND ("createdBy"."deleted_at" IS NULL)
  `,
  orderCreatedBy: (order: Order): string => `
  ORDER BY "createdBy"."first_name" || '' || "createdBy"."last_name" IS NULL, "createdBy"."first_name" || '' || "createdBy"."last_name" ${order}
  `, // NULL last
  filterMultipleCreatedBy: (createdBy: string[]): string => `
  AND transaction.created_by_id In('${createdBy.join("','")}')
  `,

  // ================== ASSIGNER + CREATED BY ===============
  filterMultipleAssignersCreatedBy: (assigners: string[], createdBy: string[]): string => `
  AND (assigner.id In('${assigners.join("','")}') OR transaction.created_by_id In('${createdBy.join("','")}'))
  `,

  // ================== COMPANY ===============
  companyFilter: (companyId: string): string => `
  AND "createdBy"."company_id"='${companyId}'
  `,

  // ================== APPOINTMENT ===============
  joinAppointment: `
  LEFT JOIN "appointments" "appointment"
    ON "appointment"."transaction_id"="transaction"."id" AND ("appointment"."deleted_at" IS NULL)
  `,
  withoutNotaryFilter: (withoutNotary: boolean): string => `
  AND "appointment"."notary_id" ${withoutNotary ? 'IS NULL' : 'IS NOT NULL'}
  `,

  // ================== QUERY ===============
  query: (searchResults: Record<string, { root: string; ids: string[] }>): string => {
    const allKeys = Object.keys(searchResults).filter((key) => searchResults[key].ids.length > 0);
    return `AND(
      ${searchResults[allKeys[0]].root} In('${searchResults[allKeys[0]].ids.join("','")}')
      ${allKeys
        .slice(1)
        .map((key) => `OR ${searchResults[key].root} In('${searchResults[key].ids.join("','")}')`)
        .join('\n')}
    )`;
  },

  // ================== LOCATIONS ===============
  filterLocations: (locationIds: string[]): string => `
  AND "transaction"."location_id" IN ('${locationIds.join("', '")}')
  `,
};

export interface IFindByGraphqlArgumentsOptions<E, A> extends FindOneOptions<E> {
  where?: FindConditions<E> & A;
  skip?: number;
  take?: number;
}

export interface ITransactionAuthFilter {
  companyId?: string;
}

export type TransactionFindAndCountOptions = TransactionArgs & ITransactionAuthFilter;
