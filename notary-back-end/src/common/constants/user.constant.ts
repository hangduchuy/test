 
'use strict';
import { snakeCase } from 'typeorm/util/StringUtils';

import Order from './order.constant';

export enum RoleType {
  ADMIN = 'ADMIN',
  NOTARY = 'NOTARY',
  CLIENT = 'CLIENT',
  SIGNATORY = 'SIGNATORY',
}

export enum CompanyRoleType {
  ADMIN = 'ADMIN',
  REGULAR = 'REGULAR',
}

export enum StatusType {
  SENT = 'SENT',
  REGISTERED = 'REGISTERED',
  ACTIVE = 'ACTIVE',
  DISABLED = 'DISABLED',
}

export const CLIENT_DEFAULT_ID = '11f46316-1e7c-4e32-b456-e8978026abd8';
export const NOTARY_DEFAULT_ID = 'bc76a845-700a-4e69-b907-93633fc713b0';

export const invoiceUserBaseSQL = `
SELECT 
{{select}}
{{count}}
FROM "users" "user" 

LEFT JOIN
	(SELECT
	"invoice"."notary_id" as "target",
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
	GROUP BY "invoice"."notary_id") AS "invoice"
ON "invoice"."target" = "user"."id"

{{notaryJoinAppointment}}

WHERE
( "user"."deleted_at" IS NULL )
AND ( "user"."status" = 'ACTIVE' )
AND ( "user"."role" = 'NOTARY' )
{{query}}
{{hasBalance}}
{{filterId}}

{{order}}

{{take}}
{{skip}}
`;

export const invoiceUserSubSQLs = {
  select: `
  "user"."id" AS "id", 
  "user"."status" AS "status", 
  "user"."created_at" AS "createdAt", 
  "user"."updated_at" AS "updatedAt", 
  "user"."deleted_at" AS "deletedAt", 
  "user"."email" AS "email", 
  "user"."password" AS "password", 
  "user"."role" AS "role", 
  "user"."first_name" AS "firstName", 
  "user"."last_name" AS "lastName", 
  "user"."availability_timezone" AS "availabilityTimezone", 
  "user"."address1" AS "address1", 
  "user"."address2" AS "address2", 
  "user"."city" AS "city", 
  "user"."zip" AS "zip", 
  "user"."state" AS "state", 
  "user"."payment_detail" AS "paymentDetail", 
  "user"."notary_commission_license" AS "notaryCommissionLicense",
  "user"."background_check_report" AS "backgroundCheckReport", 
  "user"."certifications" AS "certifications", 
  "user"."tax_information" AS "taxInformation", 
  "user"."insurance_policies" AS "insurancePolicies", 
  "user"."shipping_address" AS "shippingAddress", 
  "user"."is_verified" AS "isVerified", 
  "user"."user_address" AS "userAddress", 
  "user"."doc_shipping_address" AS "docShippingAddress", 
  "user"."payment_address" AS "paymentAddress", 
  "user"."coordinate" AS "coordinate", 
  "user"."company_id" AS "company", 
  "user"."avatar_id" AS "avatar",
  "user"."backup_status" AS "backupStatus",
  "user"."company_role" AS "companyRole",
  "user"."email_disable" AS "emailDisable",
  "user"."able_scan_doc" AS "ableScanDoc",
  "invoice"."total" AS "total",
  "invoice"."paid" AS "paid",
  "appointment"."cnt" AS "appointmentCount",
  "invoice"."balance" AS "balance"
  `,
  count: `
  COUNT(1) AS "cnt"
  `,
  filterId: (id: string): string => `
  AND "user"."id" = '${id}'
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
  query: (ids: string[]): string => `
  AND ( "user"."id" IN('${ids.join("','")}') )
  `,
  order: (attribute: string, order: Order): string => {
    switch (attribute) {
      case 'name':
        return `
        ORDER BY "user"."first_name" || '' || "user"."last_name" IS NULL, "user"."first_name" || '' || "user"."last_name" ${order}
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
    ORDER BY "user"."${snakeCase(attribute)}" IS NULL, "user"."${snakeCase(attribute)}" ${order}
    `;
  },
  notaryJoinAppointment: `
  LEFT JOIN (SELECT 
  COALESCE(COUNT(1),0) as "cnt",
  "appointment"."notary_id" as "notary"
  FROM "appointments" "appointment"
  WHERE "appointment"."deleted_at" IS NULL
  GROUP BY "appointment"."notary_id") as "appointment"
  ON "appointment"."notary" = "user"."id"    
  `,
  take: (take: number): string => `
  LIMIT ${take}
  `,
  skip: (skip: number): string => `
  OFFSET ${skip}
  `,
};
