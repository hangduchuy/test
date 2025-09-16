import { snakeCase } from 'typeorm/util/StringUtils';

import Order from './order.constant';

export const COMPANY_DEFAULT_ID = '3ee39721-4b3f-467a-a66e-53866dcced06';

export const invoiceCompanyBaseSQL = `
SELECT 
{{select}}
{{count}}
FROM "companies" "company" 

LEFT JOIN
	(SELECT
	"invoice"."company_id" as "company",
	COALESCE(SUM("invoice_detail"."total"),0) as "total",
	COALESCE(SUM("payment"."paid"),0) as "paid",
	(COALESCE(SUM("invoice_detail"."total"),0) - COALESCE(SUM("payment"."paid"),0)) AS "balance"
	FROM "invoices" "invoice"
	
	INNER JOIN
		(SELECT 
		    "invoice_detail"."invoice_id",
		    SUM("invoice_detail"."fee") AS "total"
		  FROM "invoice_details" "invoice_detail"
		  WHERE "invoice_detail"."deleted_at" IS NULL
		  GROUP BY "invoice_detail"."invoice_id") AS "invoice_detail"
	ON "invoice_detail"."invoice_id" = "invoice"."id"
	
	LEFT JOIN
		(SELECT 
		    "payment"."invoice_id",
		    SUM("payment"."amount") AS "paid"
		  FROM "payments" "payment"
		  WHERE "payment"."deleted_at" IS NULL
		  GROUP BY "payment"."invoice_id") AS "payment"
	ON "payment"."invoice_id" = "invoice"."id"
	
	WHERE "invoice"."deleted_at" IS NULL
	GROUP BY "invoice"."company_id") AS "invoice"
ON "invoice"."company" = "company"."id"

{{companyJoinAppointment}}

WHERE
( "company"."deleted_at" IS NULL )
AND "company"."id" NOT IN('${COMPANY_DEFAULT_ID}')
{{hasBalance}}
{{filterId}}

{{order}}

{{take}}
{{skip}}
`;

export const invoiceCompanySubSQLs = {
  // select: `
  // "company"."id" AS "id",
  // "company"."status" AS "status",
  select: `
  "company"."id" AS "id", 
  "company"."created_at" AS "createdAt", 
  "company"."updated_at" AS "updatedAt", 
  "company"."deleted_at" AS "deletedAt",
  "company"."name" AS "name",
  "company"."address" AS "address",
  "company"."avatar_id" AS "avatar",
  "invoice"."total" AS "total",
  "invoice"."paid" AS "paid",
  "appointment"."cnt" AS "appointmentCount",
  "invoice"."balance" AS "balance"
  `,
  count: `
  COUNT(1) AS "cnt"
  `,
  hasBalance: (hasBalance: boolean): string => {
    if (hasBalance === true) {
      // has balance > 0
      return `
      AND ("invoice"."balance" > 0)
      `;
    }
    if (hasBalance === false) {
      // balance = 0
      return `
      AND ("invoice"."balance" = 0 OR "invoice"."balance" IS NULL)
      `;
    }
    // get all
    return '';
  },
  filterId: (ids: string[]): string =>
    ids.length > 1
      ? `
  AND "company"."id" IN ('${ids.join("','")}')
  `
      : `
  AND "company"."id" = '${ids[0]}'
  `,
  order: (attribute: string, order: Order): string => {
    switch (attribute) {
      case 'name':
        return `
        ORDER BY "company"."name" IS NULL, "company"."name" ${order}
        `;
      case 'appointmentCount':
        return `
        ORDER BY "appointment"."cnt" IS ${order === Order.ASC ? 'NOT' : ''} NULL, "appointment"."cnt" ${order}
        `;
      case 'total':
        return `
        ORDER BY "invoice"."total" IS ${order === Order.ASC ? 'NOT' : ''} NULL, "invoice"."total" ${order}
        `;
      case 'paid':
        return `
        ORDER BY "invoice"."paid" IS ${order === Order.ASC ? 'NOT' : ''} NULL, "invoice"."paid" ${order}
        `;
      case 'balance':
        return `
        ORDER BY "invoice"."balance" IS ${order === Order.ASC ? 'NOT' : ''} NULL, "invoice"."balance" ${order}
        `;
    }
    return `
    ORDER BY "company"."${snakeCase(attribute)}" IS NULL, "company"."${snakeCase(attribute)}" ${order}
    `;
  },
  companyJoinAppointment: `
  LEFT JOIN (SELECT 
  COALESCE(COUNT(1),0) as "cnt",
  "user"."company_id" as "company"
  FROM "appointments" "appointment"
  INNER JOIN 
    "transactions" "transaction" 
    ON "transaction"."id" = "appointment"."transaction_id"
    AND "transaction"."deleted_at" IS NULL
  INNER JOIN
    "users" "user"
    ON "user"."id" = "transaction"."created_by_id"
    AND "user"."deleted_at" IS NULL
  WHERE "appointment"."deleted_at" IS NULL
  GROUP BY "user"."company_id") as "appointment"
  ON "appointment"."company" = "company"."id"    
  `,
  take: (take: number): string => `
  LIMIT ${take}
  `,
  skip: (skip: number): string => `
  OFFSET ${skip}
  `,
};
