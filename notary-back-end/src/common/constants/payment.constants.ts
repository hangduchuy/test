export enum PaymentMethod {
  CHECK = 'CHECK',
  ACH = 'ACH',
  CREDIT_CARD = 'CREDIT_CARD',
  CASH = 'CASH',
}

export const summaryPriceBaseSQL = `
SELECT 
	"sum"."sum" as "sum",
	"paid"."paid" as "paid"
FROM
(SELECT SUM("invoice_detail"."fee") as "sum"
FROM "invoice_details" "invoice_detail"
INNER JOIN
	"invoices" "invoice" 
ON 
	"invoice"."id" = "invoice_detail"."invoice_id" AND
	"invoice"."type" = '{{invoiceType}}' AND
  {{targetIds}}
	"invoice"."deleted_at" IS NULL
WHERE "invoice_detail"."deleted_at" IS NULL) as "sum",
(SELECT SUM("payment"."amount") as "paid"
FROM "payments" "payment"
INNER JOIN
	"invoices" "invoice" 
ON 
	"invoice"."id" = "payment"."invoice_id" AND
	"invoice"."type" = '{{invoiceType}}' AND
  {{targetIds}}
	"invoice"."deleted_at" IS NULL
WHERE "payment"."deleted_at" IS NULL) as "paid"
LIMIT 1;
`;
