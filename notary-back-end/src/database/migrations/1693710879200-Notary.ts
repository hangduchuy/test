/* eslint-disable max-len */
import type { MigrationInterface, QueryRunner } from 'typeorm';

export class Notary1693710879200 implements MigrationInterface {
  name = 'Notary1693710879200';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'CREATE TABLE "invoice_details" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "invoice_id" uuid NOT NULL, "appointment_id" uuid NOT NULL, "fee" integer NOT NULL, CONSTRAINT "PK_3b7f561bae12fac5d2d0df9682b" PRIMARY KEY ("id"))',
    );
    await queryRunner.query("CREATE TYPE \"payment_method_enum\" AS ENUM('CHECK', 'ACH', 'CREDIT_CARD', 'CASH')");
    await queryRunner.query(
      'CREATE TABLE "payments" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "method" "payment_method_enum" NOT NULL, "reference" character varying, "amount" double precision NOT NULL, "invoice_id" uuid NOT NULL, CONSTRAINT "PK_197ab7af18c93fbb0c9b28b4a59" PRIMARY KEY ("id"))',
    );
    await queryRunner.query(
      "CREATE TYPE \"documents_type_enum\" AS ENUM('BOND', 'COMMISSION', 'INSURANCE', 'TRANSACTION', 'APPOINTMENT')",
    );
    await queryRunner.query("CREATE TYPE \"document_sub_type_enum\" AS ENUM('SHIPPING_LABEL', 'SCANNED', 'COMMON')");
    await queryRunner.query("CREATE TYPE \"document_status_enum\" AS ENUM('VERIFIED', 'UNVERIFIED', 'PENDING')");
    await queryRunner.query(
      'CREATE TABLE "documents" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "type" "documents_type_enum" NOT NULL, "sub_type" "document_sub_type_enum" NOT NULL DEFAULT \'COMMON\', "status" "document_status_enum" NOT NULL DEFAULT \'UNVERIFIED\', "details" jsonb, "transaction_id" uuid, "user_id" uuid, CONSTRAINT "PK_ac51aa5181ee2036f5ca482857c" PRIMARY KEY ("id"))',
    );
    await queryRunner.query(
      'CREATE TABLE "users_locations" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "manage_users_permission" boolean NOT NULL DEFAULT false, "manage_locations_permission" boolean NOT NULL DEFAULT false, "client_permission" boolean NOT NULL DEFAULT false, "user_id" uuid NOT NULL, "location_id" uuid NOT NULL, CONSTRAINT "PK_e6f7dbc68d6a6bbfcdf0aaf0d03" PRIMARY KEY ("id"))',
    );
    await queryRunner.query(
      'CREATE TABLE "locations" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "address" jsonb, "name" character varying, "number" character varying, "company_id" uuid NOT NULL, "return_shipping_account" jsonb, CONSTRAINT "PK_7cc1c9e3853b94816c094825e74" PRIMARY KEY ("id"))',
    );
    await queryRunner.query("CREATE TYPE \"log_level_enum\" AS ENUM('INFO', 'WARNING', 'ERROR')");
    await queryRunner.query(
      "CREATE TYPE \"log_type_enum\" AS ENUM('DOCUMENT', 'APPOINTMENT', 'TRANSACTION', 'GENERAL')",
    );
    await queryRunner.query(
      "CREATE TYPE \"activity_log_enum\" AS ENUM('CREATED', 'MODIFIED', 'FILE_ACTION', 'STATUS', 'CANCELLED')",
    );
    await queryRunner.query(
      'CREATE TABLE "logger" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "level" "log_level_enum" NOT NULL DEFAULT \'INFO\', "type" "log_type_enum" NOT NULL DEFAULT \'GENERAL\', "activity_type" "activity_log_enum" NOT NULL, "details" jsonb, "transaction_id" uuid, "user_id" uuid NOT NULL, CONSTRAINT "PK_46cad7e44f77ea2fa7da01e7828" PRIMARY KEY ("id"))',
    );
    await queryRunner.query(
      'CREATE TABLE "prices" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "notary_in_person_offer" integer DEFAULT \'0\', "notary_ron_offer" integer DEFAULT \'0\', "system_in_person_fee" integer DEFAULT \'0\', "system_ron_fee" integer DEFAULT \'0\', "notary_fee_percentage" integer DEFAULT \'0\', CONSTRAINT "PK_2e40b9e4e631a53cd514d82ccd2" PRIMARY KEY ("id"))',
    );
    await queryRunner.query(
      'CREATE TABLE "service_types" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "name" character varying NOT NULL, "description" character varying, CONSTRAINT "PK_1dc93417a097cdee3491f39d7cc" PRIMARY KEY ("id"))',
    );
    await queryRunner.query(
      'CREATE TABLE "price_settings" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "transaction_type_id" uuid, "service_type_id" uuid, "notary_id" uuid, "company_id" uuid, "price_in_person" integer NOT NULL, "price_ron" integer NOT NULL, "notary_percentage" integer, CONSTRAINT "PK_29293f33671bccb92a7bf64c51e" PRIMARY KEY ("id"))',
    );
    await queryRunner.query(
      'CREATE TABLE "transaction_types" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "name" character varying NOT NULL, "description" character varying, "service_type_id" uuid NOT NULL, "company_id" uuid, "configs" jsonb, CONSTRAINT "PK_2a49fe7879bf8a02812639cea61" PRIMARY KEY ("id"))',
    );
    await queryRunner.query(
      "CREATE TYPE \"trans_status_enum\" AS ENUM('ACTIVE', 'CLOSED', 'CANCELLED', 'MATCHED', 'COMPLETED')",
    );
    await queryRunner.query(
      'CREATE TABLE "transactions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "reference" character varying NOT NULL, "description" character varying NOT NULL, "status" "trans_status_enum" NOT NULL DEFAULT \'ACTIVE\', "created_by_id" uuid NOT NULL, "is_paid" boolean NOT NULL DEFAULT false, "transaction_type_id" uuid, "location_id" uuid, "required_scan_doc" boolean NOT NULL DEFAULT false, "return_shipping_address" jsonb, "return_shipping_number" character varying, "return_shipping_account" jsonb, "price_id" uuid, CONSTRAINT "REL_5b40f57b6820cf43cce3c6bc23" UNIQUE ("price_id"), CONSTRAINT "PK_a219afd8dd77ed80f5a862f1db9" PRIMARY KEY ("id"))',
    );
    await queryRunner.query("CREATE TYPE \"invoice_type_enum\" AS ENUM('NOTARY', 'CLIENT')");
    await queryRunner.query(
      'CREATE TABLE "invoices" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "invoice_id" character varying NOT NULL, "type" "invoice_type_enum" NOT NULL, "company_id" uuid, "notary_id" uuid, "transaction_id" uuid NOT NULL, CONSTRAINT "PK_668cef7c22a427fd822cc1be3ce" PRIMARY KEY ("id"))',
    );
    await queryRunner.query(
      'CREATE TABLE "companies" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "name" character varying NOT NULL, "address" jsonb, "avatar_id" uuid, CONSTRAINT "PK_d4bc3e82a314fa9e29f652c2c22" PRIMARY KEY ("id"))',
    );
    await queryRunner.query(
      'CREATE TABLE "notary_upload_documents" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "details" jsonb, "user_id" uuid NOT NULL, "appointment_id" uuid NOT NULL, "parent_document_id" uuid, "version" smallint, "file_id" uuid, CONSTRAINT "REL_c5f66edebacc345d308e0b7d43" UNIQUE ("file_id"), CONSTRAINT "PK_7b35ccb4c103dbe4bdbc7b49eb1" PRIMARY KEY ("id"))',
    );
    await queryRunner.query("CREATE TYPE \"returned_document_feedback_status_enum\" AS ENUM('ACCEPTED', 'REJECTED')");
    await queryRunner.query(
      'CREATE TABLE "returned_document_feedbacks" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "user_id" uuid NOT NULL, "notary_upload_document_id" uuid NOT NULL, "status" "returned_document_feedback_status_enum" NOT NULL, "content" text, CONSTRAINT "PK_26abad77d6bfdd3b0e46aa2c132" PRIMARY KEY ("id"))',
    );
    await queryRunner.query(
      'CREATE TABLE "files" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "name" character varying NOT NULL, "type" character varying NOT NULL, "extension" character varying, "path" character varying NOT NULL, "pipe_from" character varying NOT NULL, "thumbnail_pipe_from" character varying, "document_id" uuid, "user_id" uuid, "details" jsonb, "size" integer, "returned_document_feedback_id" uuid, CONSTRAINT "PK_6c16b9093a142e0e7613b04a3d9" PRIMARY KEY ("id"))',
    );
    await queryRunner.query("CREATE TYPE \"message_status_enum\" AS ENUM('UNREAD', 'READ', 'REVOKED')");
    await queryRunner.query(
      'CREATE TABLE "messages" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "status" "message_status_enum" NOT NULL DEFAULT \'UNREAD\', "message" character varying NOT NULL, "from_id" uuid NOT NULL, "chat_room_id" uuid NOT NULL, CONSTRAINT "PK_18325f38ae6de43878487eff986" PRIMARY KEY ("id"))',
    );
    await queryRunner.query(
      'CREATE TABLE "chat_rooms" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, CONSTRAINT "PK_c69082bd83bffeb71b0f455bd59" PRIMARY KEY ("id"))',
    );
    await queryRunner.query(
      'CREATE TABLE "chat_relations" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "user_id" uuid NOT NULL, "chat_room_id" uuid NOT NULL, "leftTime" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_b9a06587fb9d98a5ae4f5b64166" PRIMARY KEY ("id"))',
    );
    await queryRunner.query(
      "CREATE TYPE \"review_status_enum\" AS ENUM('OPEN', 'APPROVED', 'CHANGE_REQUESTED', 'REJECTED')",
    );
    await queryRunner.query(
      'CREATE TABLE "user_reviews" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "details" jsonb, "status" "review_status_enum" NOT NULL DEFAULT \'OPEN\', "user_id" uuid, "created_by_id" uuid, CONSTRAINT "PK_24de027fbe1bf4d1c39817dc8da" PRIMARY KEY ("id"))',
    );
    await queryRunner.query(
      'CREATE TABLE "user_groups" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "name" character varying, CONSTRAINT "PK_ea7760dc75ee1bf0b09ab9b3289" PRIMARY KEY ("id"))',
    );
    await queryRunner.query(
      'CREATE TABLE "user_to_groups" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "group_id" uuid, "user_id" uuid, CONSTRAINT "PK_3f327d90f9e2a4dbb0292172e65" PRIMARY KEY ("id"))',
    );
    await queryRunner.query("CREATE TYPE \"contacts_number_type_enum\" AS ENUM('CELL', 'FAX', 'PHONE')");
    await queryRunner.query(
      'CREATE TABLE "contacts" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "number" character varying NOT NULL, "type" character varying NOT NULL, "number_type" "contacts_number_type_enum" NOT NULL, "priority" integer NOT NULL, "user_id" uuid, CONSTRAINT "PK_b99cd40cfd66a99f1571f4f72e6" PRIMARY KEY ("id"))',
    );
    await queryRunner.query(
      'CREATE TABLE "emails" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "address" character varying NOT NULL, "type" character varying NOT NULL, "priority" integer NOT NULL, "user_id" uuid, CONSTRAINT "PK_a54dcebef8d05dca7e839749571" PRIMARY KEY ("id"))',
    );
    await queryRunner.query(
      'CREATE TABLE "tokens" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "token" character varying NOT NULL, "expired" boolean NOT NULL DEFAULT false, "expired_at" TIMESTAMP NOT NULL DEFAULT (NOW() + INTERVAL \'1 day\'), "user_id" uuid, CONSTRAINT "PK_3001e89ada36263dabf1fb6210a" PRIMARY KEY ("id"))',
    );
    await queryRunner.query(
      'CREATE TABLE "worktimes" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "from" character varying NOT NULL, "to" character varying NOT NULL, "workday_id" uuid, CONSTRAINT "PK_db910e160ae2fd0166033bc7826" PRIMARY KEY ("id"))',
    );
    await queryRunner.query(
      "CREATE TYPE \"workdays_day_enum\" AS ENUM('MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY')",
    );
    await queryRunner.query(
      'CREATE TABLE "workdays" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "day" "workdays_day_enum" NOT NULL, "availability" boolean NOT NULL DEFAULT false, "user_id" uuid, CONSTRAINT "PK_1666e414b295cdbf06339119681" PRIMARY KEY ("id"))',
    );
    await queryRunner.query("CREATE TYPE \"users_role_enum\" AS ENUM('ADMIN', 'NOTARY', 'CLIENT', 'SIGNATORY')");
    await queryRunner.query("CREATE TYPE \"user_status_enum\" AS ENUM('SENT', 'REGISTERED', 'ACTIVE', 'DISABLED')");
    await queryRunner.query("CREATE TYPE \"company_roles_enum\" AS ENUM('ADMIN', 'REGULAR')");
    await queryRunner.query(
      "CREATE TYPE \"user_backup_status_enum\" AS ENUM('SENT', 'REGISTERED', 'ACTIVE', 'DISABLED')",
    );
    await queryRunner.query(
      'CREATE TABLE "users" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "email" character varying NOT NULL, "password" character varying NOT NULL, "role" "users_role_enum" NOT NULL DEFAULT \'CLIENT\', "status" "user_status_enum" NOT NULL DEFAULT \'SENT\', "first_name" character varying, "last_name" character varying, "availability_timezone" character varying, "address1" character varying, "address2" character varying, "city" character varying, "zip" character varying, "state" character varying, "payment_detail" character varying, "notary_commission_license" character varying, "background_check_report" character varying, "certifications" character varying, "tax_information" character varying, "insurance_policies" character varying, "shipping_address" character varying, "is_verified" boolean NOT NULL DEFAULT false, "user_address" jsonb, "doc_shipping_address" jsonb, "payment_address" jsonb, "coordinate" jsonb DEFAULT null, "company_id" uuid, "company_role" "company_roles_enum", "backup_status" "user_backup_status_enum", "email_disable" jsonb NOT NULL DEFAULT \'{"profile":false,"transaction":false,"appointment":false,"assignment":false,"invoice":false,"payment":false,"all":false}\', "main_location_id" uuid, "able_scan_doc" boolean NOT NULL DEFAULT false, "maximum_distance" integer, "avatar_id" uuid, CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"), CONSTRAINT "REL_c3401836efedec3bec459c8f81" UNIQUE ("avatar_id"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))',
    );
    await queryRunner.query("CREATE TYPE \"negotiation_status_enum\" AS ENUM('PENDING', 'ACCEPTED', 'REJECTED')");
    await queryRunner.query(
      'CREATE TABLE "negotiation" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "user_id" uuid NOT NULL, "status" "negotiation_status_enum" NOT NULL DEFAULT \'PENDING\', "assignment_id" uuid NOT NULL, "desired_price" integer, "message" text, CONSTRAINT "PK_c988d33adecae4a5b39bab5d210" PRIMARY KEY ("id"))',
    );
    await queryRunner.query(
      "CREATE TYPE \"assignment_status_enum\" AS ENUM('PENDING', 'APPROVED', 'NEGOTIATING', 'REJECTED')",
    );
    await queryRunner.query(
      'CREATE TABLE "appointment_assignments" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "status" "assignment_status_enum" NOT NULL DEFAULT \'PENDING\', "notary_id" uuid NOT NULL, "appointment_id" uuid NOT NULL, "price_id" uuid, CONSTRAINT "REL_2b1b05339a627b8eb8a0f180d8" UNIQUE ("price_id"), CONSTRAINT "PK_21b20aff7f0dcb16fc9104faf16" PRIMARY KEY ("id"))',
    );
    await queryRunner.query(
      "CREATE TYPE \"appointment_status_enum\" AS ENUM('OPEN', 'APPROVED', 'REQUESTED', 'CANCELLED', 'COMPLETED')",
    );
    await queryRunner.query("CREATE TYPE \"appointment_type_enum\" AS ENUM('IN_PERSON', 'RON')");
    await queryRunner.query(
      "CREATE TYPE \"appointment_document_status_enum\" AS ENUM('NONE', 'SCANNED', 'MAILED', 'UPLOADED', 'ACCEPTED', 'REJECTED')",
    );
    await queryRunner.query("CREATE TYPE \"appointment_auto_assign_status_enum\" AS ENUM('NONE', 'RUNNING', 'PAUSE')");
    await queryRunner.query(
      'CREATE TABLE "appointments" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "status" "appointment_status_enum" NOT NULL DEFAULT \'OPEN\', "type" "appointment_type_enum" NOT NULL DEFAULT \'IN_PERSON\', "signatory_transaction_type_id" uuid, "date" TIMESTAMP, "address" jsonb, "duration" integer NOT NULL DEFAULT \'3600\', "notary_id" uuid, "transaction_id" uuid, "description" character varying NOT NULL DEFAULT \'\', "document_status" "appointment_document_status_enum" NOT NULL DEFAULT \'NONE\', "auto_generate_shipping_label" boolean NOT NULL DEFAULT false, "shipping_options" jsonb, "auto_assign_status" "appointment_auto_assign_status_enum" NOT NULL DEFAULT \'NONE\', "price_id" uuid, "chat_room_id" uuid, CONSTRAINT "REL_ed2251c5c3084c519f233976f0" UNIQUE ("price_id"), CONSTRAINT "REL_cb499307a1ac681948472277ad" UNIQUE ("chat_room_id"), CONSTRAINT "PK_4a437a9a27e948726b8bb3e36ad" PRIMARY KEY ("id"))',
    );
    await queryRunner.query(
      'CREATE TABLE "user_favorites" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "user_id" uuid NOT NULL, "favored_user_id" uuid NOT NULL, CONSTRAINT "PK_6c472a19a7423cfbbf6b7c75939" PRIMARY KEY ("id"))',
    );
    await queryRunner.query(
      'CREATE TABLE "user_ratings" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "appointment_id" uuid NOT NULL, "rater_user_id" uuid NOT NULL, "rated_user_id" uuid NOT NULL, "rating" real NOT NULL, "review" text DEFAULT null, CONSTRAINT "PK_9de3e405c7a1a3a8ce4c0715993" PRIMARY KEY ("id"))',
    );
    await queryRunner.query(
      'CREATE TABLE "transactions_assigners" ("transactions_id" uuid NOT NULL, "users_id" uuid NOT NULL, CONSTRAINT "PK_fd970a1d01c78dbb6f1a73023b7" PRIMARY KEY ("transactions_id", "users_id"))',
    );
    await queryRunner.query(
      'CREATE INDEX "IDX_68ca4570db9585984a015ecc3a" ON "transactions_assigners" ("transactions_id") ',
    );
    await queryRunner.query('CREATE INDEX "IDX_52e2dc9c8af7afef3091892c0a" ON "transactions_assigners" ("users_id") ');
    await queryRunner.query(
      'CREATE TABLE "transactions_signatories" ("transactions_id" uuid NOT NULL, "users_id" uuid NOT NULL, CONSTRAINT "PK_cc0a0bac6f27ac7a1a72fb24e21" PRIMARY KEY ("transactions_id", "users_id"))',
    );
    await queryRunner.query(
      'CREATE INDEX "IDX_c9f5ff959a906389bfb4866304" ON "transactions_signatories" ("transactions_id") ',
    );
    await queryRunner.query(
      'CREATE INDEX "IDX_9a0bfebf045483a3c4bc88d874" ON "transactions_signatories" ("users_id") ',
    );
    await queryRunner.query(
      'CREATE TABLE "companies_service_types" ("companies_id" uuid NOT NULL, "service_types_id" uuid NOT NULL, CONSTRAINT "PK_133d91bedce72da07bca9495ae6" PRIMARY KEY ("companies_id", "service_types_id"))',
    );
    await queryRunner.query(
      'CREATE INDEX "IDX_d7b3496631a32a7b9f5aa40054" ON "companies_service_types" ("companies_id") ',
    );
    await queryRunner.query(
      'CREATE INDEX "IDX_d78e873c2e2700efaea510b913" ON "companies_service_types" ("service_types_id") ',
    );
    await queryRunner.query(
      'CREATE TABLE "messages_files" ("messages_id" uuid NOT NULL, "files_id" uuid NOT NULL, CONSTRAINT "PK_051ef43460077d9221597670f13" PRIMARY KEY ("messages_id", "files_id"))',
    );
    await queryRunner.query('CREATE INDEX "IDX_d2bea6984a776b1de97cbb560f" ON "messages_files" ("messages_id") ');
    await queryRunner.query('CREATE INDEX "IDX_ed3209b9229f0c70e8d912af54" ON "messages_files" ("files_id") ');
    await queryRunner.query(
      'CREATE TABLE "notary_service_types" ("users_id" uuid NOT NULL, "service_types_id" uuid NOT NULL, CONSTRAINT "PK_80ba8e619ed652114372a434ab3" PRIMARY KEY ("users_id", "service_types_id"))',
    );
    await queryRunner.query('CREATE INDEX "IDX_c562c1d79d22fe06673cc0c6c5" ON "notary_service_types" ("users_id") ');
    await queryRunner.query(
      'CREATE INDEX "IDX_ca514ef7d6b7cc5a88fde84d37" ON "notary_service_types" ("service_types_id") ',
    );
    await queryRunner.query(
      'CREATE TABLE "appointments_signatories" ("appointments_id" uuid NOT NULL, "users_id" uuid NOT NULL, CONSTRAINT "PK_501b425998669634490fff73de4" PRIMARY KEY ("appointments_id", "users_id"))',
    );
    await queryRunner.query(
      'CREATE INDEX "IDX_76bd2d4f8df8a8e46ec177bae2" ON "appointments_signatories" ("appointments_id") ',
    );
    await queryRunner.query(
      'CREATE INDEX "IDX_de6a72c82a81866895dc8f9c77" ON "appointments_signatories" ("users_id") ',
    );
    await queryRunner.query(
      'CREATE TABLE "appointments_files" ("appointments_id" uuid NOT NULL, "files_id" uuid NOT NULL, CONSTRAINT "PK_e0fad159a03672b1908e10942a2" PRIMARY KEY ("appointments_id", "files_id"))',
    );
    await queryRunner.query(
      'CREATE INDEX "IDX_05b015553a885e0c5283c24b71" ON "appointments_files" ("appointments_id") ',
    );
    await queryRunner.query('CREATE INDEX "IDX_14d103c30260949134aa074a63" ON "appointments_files" ("files_id") ');
    await queryRunner.query(
      'ALTER TABLE "invoice_details" ADD CONSTRAINT "FK_2da75e038c5b463f19965b4c739" FOREIGN KEY ("invoice_id") REFERENCES "invoices"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "invoice_details" ADD CONSTRAINT "FK_a03bfd12b2324d6799447862552" FOREIGN KEY ("appointment_id") REFERENCES "appointments"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "payments" ADD CONSTRAINT "FK_563a5e248518c623eebd987d43e" FOREIGN KEY ("invoice_id") REFERENCES "invoices"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "documents" ADD CONSTRAINT "FK_c7481daf5059307842edef74d73" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "documents" ADD CONSTRAINT "FK_db9157d0ba4b49bc5c1746f0592" FOREIGN KEY ("transaction_id") REFERENCES "transactions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "users_locations" ADD CONSTRAINT "FK_a3338bbb9872375fa528508c8f5" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "users_locations" ADD CONSTRAINT "FK_bd324a2253146b81547e5f3d9df" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "locations" ADD CONSTRAINT "FK_4f97374ec57955950cf6ab13326" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "logger" ADD CONSTRAINT "FK_d098b332bed5ba06e67033e603f" FOREIGN KEY ("transaction_id") REFERENCES "transactions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "logger" ADD CONSTRAINT "FK_063112e212e4d841f4c7cedc269" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "price_settings" ADD CONSTRAINT "FK_cd6cce16075aa20c4966493ffa1" FOREIGN KEY ("transaction_type_id") REFERENCES "transaction_types"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "price_settings" ADD CONSTRAINT "FK_80b460c93cb3efcdbb25a037af1" FOREIGN KEY ("service_type_id") REFERENCES "service_types"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "price_settings" ADD CONSTRAINT "FK_34297212d695cd3f7e1c2e72c56" FOREIGN KEY ("notary_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "price_settings" ADD CONSTRAINT "FK_c82914b651cd3dc1c061823f3bf" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "transaction_types" ADD CONSTRAINT "FK_0352a1186b8b9e6ad3dada8f1e4" FOREIGN KEY ("service_type_id") REFERENCES "service_types"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "transaction_types" ADD CONSTRAINT "FK_b9293a520868ff38db8995525c1" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "transactions" ADD CONSTRAINT "FK_361b4545aafa33ae00d8630295c" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "transactions" ADD CONSTRAINT "FK_0088fd11d7d79f73d8824a10fcc" FOREIGN KEY ("transaction_type_id") REFERENCES "transaction_types"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "transactions" ADD CONSTRAINT "FK_45d15fec5339cf2b44ffd4c7213" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "transactions" ADD CONSTRAINT "FK_5b40f57b6820cf43cce3c6bc23b" FOREIGN KEY ("price_id") REFERENCES "prices"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "invoices" ADD CONSTRAINT "FK_42385e42f092f26bd38df549717" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "invoices" ADD CONSTRAINT "FK_c05dff85c4f90296070a11f14ae" FOREIGN KEY ("notary_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "invoices" ADD CONSTRAINT "FK_6abcea98097ae84c138c1db301b" FOREIGN KEY ("transaction_id") REFERENCES "transactions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "companies" ADD CONSTRAINT "FK_3467e7c090f5955a30b786d1a05" FOREIGN KEY ("avatar_id") REFERENCES "files"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "notary_upload_documents" ADD CONSTRAINT "FK_c5f66edebacc345d308e0b7d43b" FOREIGN KEY ("file_id") REFERENCES "files"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "notary_upload_documents" ADD CONSTRAINT "FK_2a48479983046484421a27e91a1" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "notary_upload_documents" ADD CONSTRAINT "FK_e6f5e1a83a6db7f8dd7f65ed07d" FOREIGN KEY ("appointment_id") REFERENCES "appointments"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "notary_upload_documents" ADD CONSTRAINT "FK_89cd7a58046ec75bf2f0cc43f75" FOREIGN KEY ("parent_document_id") REFERENCES "notary_upload_documents"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "returned_document_feedbacks" ADD CONSTRAINT "FK_0217b13cc68f8f18a447b005c0d" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "returned_document_feedbacks" ADD CONSTRAINT "FK_b4b141ab3d33200d12b012a453c" FOREIGN KEY ("notary_upload_document_id") REFERENCES "notary_upload_documents"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "files" ADD CONSTRAINT "FK_59226e49b38b22073a2a5315535" FOREIGN KEY ("document_id") REFERENCES "documents"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "files" ADD CONSTRAINT "FK_a7435dbb7583938d5e7d1376041" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "files" ADD CONSTRAINT "FK_0c186ce4d8f352310f1a0862799" FOREIGN KEY ("returned_document_feedback_id") REFERENCES "returned_document_feedbacks"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "messages" ADD CONSTRAINT "FK_ad62e2ac4a556ceaf98330b2910" FOREIGN KEY ("from_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "messages" ADD CONSTRAINT "FK_5bb8108b85199f4ae096599917f" FOREIGN KEY ("chat_room_id") REFERENCES "chat_rooms"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "chat_relations" ADD CONSTRAINT "FK_c91663e761470a05be99a676e97" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "chat_relations" ADD CONSTRAINT "FK_607f4cbebea8f2afd8e228171e9" FOREIGN KEY ("chat_room_id") REFERENCES "chat_rooms"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "user_reviews" ADD CONSTRAINT "FK_45b284f6ff4be100a25480f154a" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "user_reviews" ADD CONSTRAINT "FK_b0ab7ec6d1da6a2b5dce6fbb2ec" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "user_to_groups" ADD CONSTRAINT "FK_d80ba918f322630d6d6a85e193f" FOREIGN KEY ("group_id") REFERENCES "user_groups"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "user_to_groups" ADD CONSTRAINT "FK_d64fcd6b07b87cb0c7ce829eb9f" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "contacts" ADD CONSTRAINT "FK_af0a71ac1879b584f255c49c99a" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "emails" ADD CONSTRAINT "FK_4c1f50332557b4c0adb2c6cac41" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "tokens" ADD CONSTRAINT "FK_8769073e38c365f315426554ca5" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "worktimes" ADD CONSTRAINT "FK_9b5486749bb744e2d6ab9e0e842" FOREIGN KEY ("workday_id") REFERENCES "workdays"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "workdays" ADD CONSTRAINT "FK_81eaff72f36412f47f4b74bfcfc" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "users" ADD CONSTRAINT "FK_c3401836efedec3bec459c8f818" FOREIGN KEY ("avatar_id") REFERENCES "files"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "users" ADD CONSTRAINT "FK_7ae6334059289559722437bcc1c" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "users" ADD CONSTRAINT "FK_527de501f2fcd53cc64d1d25e0a" FOREIGN KEY ("main_location_id") REFERENCES "locations"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "negotiation" ADD CONSTRAINT "FK_dc8253749136f3b4fd7e6f9aec0" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "negotiation" ADD CONSTRAINT "FK_7e4e612227aad367f4213ebb374" FOREIGN KEY ("assignment_id") REFERENCES "appointment_assignments"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "appointment_assignments" ADD CONSTRAINT "FK_2dc3acae17e888899f7bf01da8f" FOREIGN KEY ("notary_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "appointment_assignments" ADD CONSTRAINT "FK_69ef3bcddac68dba640baa27c67" FOREIGN KEY ("appointment_id") REFERENCES "appointments"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "appointment_assignments" ADD CONSTRAINT "FK_2b1b05339a627b8eb8a0f180d88" FOREIGN KEY ("price_id") REFERENCES "prices"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "appointments" ADD CONSTRAINT "FK_7097ca39a95d3b52f4b9d43f745" FOREIGN KEY ("signatory_transaction_type_id") REFERENCES "transaction_types"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "appointments" ADD CONSTRAINT "FK_db7ebae504cefa0d5772356a57a" FOREIGN KEY ("notary_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "appointments" ADD CONSTRAINT "FK_01350f837207f9df74346a9c764" FOREIGN KEY ("transaction_id") REFERENCES "transactions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "appointments" ADD CONSTRAINT "FK_ed2251c5c3084c519f233976f05" FOREIGN KEY ("price_id") REFERENCES "prices"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "appointments" ADD CONSTRAINT "FK_cb499307a1ac681948472277ad0" FOREIGN KEY ("chat_room_id") REFERENCES "chat_rooms"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "user_favorites" ADD CONSTRAINT "FK_5238ce0a21cc77dc16c8efe3d36" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "user_favorites" ADD CONSTRAINT "FK_7bcaae90fab48246dea83809392" FOREIGN KEY ("favored_user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "user_ratings" ADD CONSTRAINT "FK_8e4b48da25dbc2c66d60858bc64" FOREIGN KEY ("appointment_id") REFERENCES "appointments"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "user_ratings" ADD CONSTRAINT "FK_0b1583229603098fde01b5ee076" FOREIGN KEY ("rater_user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "user_ratings" ADD CONSTRAINT "FK_51bbe2d0fd001ffea2d5d3615d4" FOREIGN KEY ("rated_user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "transactions_assigners" ADD CONSTRAINT "FK_68ca4570db9585984a015ecc3a0" FOREIGN KEY ("transactions_id") REFERENCES "transactions"("id") ON DELETE CASCADE ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "transactions_assigners" ADD CONSTRAINT "FK_52e2dc9c8af7afef3091892c0ac" FOREIGN KEY ("users_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "transactions_signatories" ADD CONSTRAINT "FK_c9f5ff959a906389bfb48663041" FOREIGN KEY ("transactions_id") REFERENCES "transactions"("id") ON DELETE CASCADE ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "transactions_signatories" ADD CONSTRAINT "FK_9a0bfebf045483a3c4bc88d874b" FOREIGN KEY ("users_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "companies_service_types" ADD CONSTRAINT "FK_d7b3496631a32a7b9f5aa400549" FOREIGN KEY ("companies_id") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "companies_service_types" ADD CONSTRAINT "FK_d78e873c2e2700efaea510b9139" FOREIGN KEY ("service_types_id") REFERENCES "service_types"("id") ON DELETE CASCADE ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "messages_files" ADD CONSTRAINT "FK_d2bea6984a776b1de97cbb560fe" FOREIGN KEY ("messages_id") REFERENCES "messages"("id") ON DELETE CASCADE ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "messages_files" ADD CONSTRAINT "FK_ed3209b9229f0c70e8d912af54b" FOREIGN KEY ("files_id") REFERENCES "files"("id") ON DELETE CASCADE ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "notary_service_types" ADD CONSTRAINT "FK_c562c1d79d22fe06673cc0c6c5b" FOREIGN KEY ("users_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "notary_service_types" ADD CONSTRAINT "FK_ca514ef7d6b7cc5a88fde84d373" FOREIGN KEY ("service_types_id") REFERENCES "service_types"("id") ON DELETE CASCADE ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "appointments_signatories" ADD CONSTRAINT "FK_76bd2d4f8df8a8e46ec177bae28" FOREIGN KEY ("appointments_id") REFERENCES "appointments"("id") ON DELETE CASCADE ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "appointments_signatories" ADD CONSTRAINT "FK_de6a72c82a81866895dc8f9c778" FOREIGN KEY ("users_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "appointments_files" ADD CONSTRAINT "FK_05b015553a885e0c5283c24b713" FOREIGN KEY ("appointments_id") REFERENCES "appointments"("id") ON DELETE CASCADE ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE "appointments_files" ADD CONSTRAINT "FK_14d103c30260949134aa074a635" FOREIGN KEY ("files_id") REFERENCES "files"("id") ON DELETE CASCADE ON UPDATE NO ACTION',
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE "appointments_files" DROP CONSTRAINT "FK_14d103c30260949134aa074a635"');
    await queryRunner.query('ALTER TABLE "appointments_files" DROP CONSTRAINT "FK_05b015553a885e0c5283c24b713"');
    await queryRunner.query('ALTER TABLE "appointments_signatories" DROP CONSTRAINT "FK_de6a72c82a81866895dc8f9c778"');
    await queryRunner.query('ALTER TABLE "appointments_signatories" DROP CONSTRAINT "FK_76bd2d4f8df8a8e46ec177bae28"');
    await queryRunner.query('ALTER TABLE "notary_service_types" DROP CONSTRAINT "FK_ca514ef7d6b7cc5a88fde84d373"');
    await queryRunner.query('ALTER TABLE "notary_service_types" DROP CONSTRAINT "FK_c562c1d79d22fe06673cc0c6c5b"');
    await queryRunner.query('ALTER TABLE "messages_files" DROP CONSTRAINT "FK_ed3209b9229f0c70e8d912af54b"');
    await queryRunner.query('ALTER TABLE "messages_files" DROP CONSTRAINT "FK_d2bea6984a776b1de97cbb560fe"');
    await queryRunner.query('ALTER TABLE "companies_service_types" DROP CONSTRAINT "FK_d78e873c2e2700efaea510b9139"');
    await queryRunner.query('ALTER TABLE "companies_service_types" DROP CONSTRAINT "FK_d7b3496631a32a7b9f5aa400549"');
    await queryRunner.query('ALTER TABLE "transactions_signatories" DROP CONSTRAINT "FK_9a0bfebf045483a3c4bc88d874b"');
    await queryRunner.query('ALTER TABLE "transactions_signatories" DROP CONSTRAINT "FK_c9f5ff959a906389bfb48663041"');
    await queryRunner.query('ALTER TABLE "transactions_assigners" DROP CONSTRAINT "FK_52e2dc9c8af7afef3091892c0ac"');
    await queryRunner.query('ALTER TABLE "transactions_assigners" DROP CONSTRAINT "FK_68ca4570db9585984a015ecc3a0"');
    await queryRunner.query('ALTER TABLE "user_ratings" DROP CONSTRAINT "FK_51bbe2d0fd001ffea2d5d3615d4"');
    await queryRunner.query('ALTER TABLE "user_ratings" DROP CONSTRAINT "FK_0b1583229603098fde01b5ee076"');
    await queryRunner.query('ALTER TABLE "user_ratings" DROP CONSTRAINT "FK_8e4b48da25dbc2c66d60858bc64"');
    await queryRunner.query('ALTER TABLE "user_favorites" DROP CONSTRAINT "FK_7bcaae90fab48246dea83809392"');
    await queryRunner.query('ALTER TABLE "user_favorites" DROP CONSTRAINT "FK_5238ce0a21cc77dc16c8efe3d36"');
    await queryRunner.query('ALTER TABLE "appointments" DROP CONSTRAINT "FK_cb499307a1ac681948472277ad0"');
    await queryRunner.query('ALTER TABLE "appointments" DROP CONSTRAINT "FK_ed2251c5c3084c519f233976f05"');
    await queryRunner.query('ALTER TABLE "appointments" DROP CONSTRAINT "FK_01350f837207f9df74346a9c764"');
    await queryRunner.query('ALTER TABLE "appointments" DROP CONSTRAINT "FK_db7ebae504cefa0d5772356a57a"');
    await queryRunner.query('ALTER TABLE "appointments" DROP CONSTRAINT "FK_7097ca39a95d3b52f4b9d43f745"');
    await queryRunner.query('ALTER TABLE "appointment_assignments" DROP CONSTRAINT "FK_2b1b05339a627b8eb8a0f180d88"');
    await queryRunner.query('ALTER TABLE "appointment_assignments" DROP CONSTRAINT "FK_69ef3bcddac68dba640baa27c67"');
    await queryRunner.query('ALTER TABLE "appointment_assignments" DROP CONSTRAINT "FK_2dc3acae17e888899f7bf01da8f"');
    await queryRunner.query('ALTER TABLE "negotiation" DROP CONSTRAINT "FK_7e4e612227aad367f4213ebb374"');
    await queryRunner.query('ALTER TABLE "negotiation" DROP CONSTRAINT "FK_dc8253749136f3b4fd7e6f9aec0"');
    await queryRunner.query('ALTER TABLE "users" DROP CONSTRAINT "FK_527de501f2fcd53cc64d1d25e0a"');
    await queryRunner.query('ALTER TABLE "users" DROP CONSTRAINT "FK_7ae6334059289559722437bcc1c"');
    await queryRunner.query('ALTER TABLE "users" DROP CONSTRAINT "FK_c3401836efedec3bec459c8f818"');
    await queryRunner.query('ALTER TABLE "workdays" DROP CONSTRAINT "FK_81eaff72f36412f47f4b74bfcfc"');
    await queryRunner.query('ALTER TABLE "worktimes" DROP CONSTRAINT "FK_9b5486749bb744e2d6ab9e0e842"');
    await queryRunner.query('ALTER TABLE "tokens" DROP CONSTRAINT "FK_8769073e38c365f315426554ca5"');
    await queryRunner.query('ALTER TABLE "emails" DROP CONSTRAINT "FK_4c1f50332557b4c0adb2c6cac41"');
    await queryRunner.query('ALTER TABLE "contacts" DROP CONSTRAINT "FK_af0a71ac1879b584f255c49c99a"');
    await queryRunner.query('ALTER TABLE "user_to_groups" DROP CONSTRAINT "FK_d64fcd6b07b87cb0c7ce829eb9f"');
    await queryRunner.query('ALTER TABLE "user_to_groups" DROP CONSTRAINT "FK_d80ba918f322630d6d6a85e193f"');
    await queryRunner.query('ALTER TABLE "user_reviews" DROP CONSTRAINT "FK_b0ab7ec6d1da6a2b5dce6fbb2ec"');
    await queryRunner.query('ALTER TABLE "user_reviews" DROP CONSTRAINT "FK_45b284f6ff4be100a25480f154a"');
    await queryRunner.query('ALTER TABLE "chat_relations" DROP CONSTRAINT "FK_607f4cbebea8f2afd8e228171e9"');
    await queryRunner.query('ALTER TABLE "chat_relations" DROP CONSTRAINT "FK_c91663e761470a05be99a676e97"');
    await queryRunner.query('ALTER TABLE "messages" DROP CONSTRAINT "FK_5bb8108b85199f4ae096599917f"');
    await queryRunner.query('ALTER TABLE "messages" DROP CONSTRAINT "FK_ad62e2ac4a556ceaf98330b2910"');
    await queryRunner.query('ALTER TABLE "files" DROP CONSTRAINT "FK_0c186ce4d8f352310f1a0862799"');
    await queryRunner.query('ALTER TABLE "files" DROP CONSTRAINT "FK_a7435dbb7583938d5e7d1376041"');
    await queryRunner.query('ALTER TABLE "files" DROP CONSTRAINT "FK_59226e49b38b22073a2a5315535"');
    await queryRunner.query(
      'ALTER TABLE "returned_document_feedbacks" DROP CONSTRAINT "FK_b4b141ab3d33200d12b012a453c"',
    );
    await queryRunner.query(
      'ALTER TABLE "returned_document_feedbacks" DROP CONSTRAINT "FK_0217b13cc68f8f18a447b005c0d"',
    );
    await queryRunner.query('ALTER TABLE "notary_upload_documents" DROP CONSTRAINT "FK_89cd7a58046ec75bf2f0cc43f75"');
    await queryRunner.query('ALTER TABLE "notary_upload_documents" DROP CONSTRAINT "FK_e6f5e1a83a6db7f8dd7f65ed07d"');
    await queryRunner.query('ALTER TABLE "notary_upload_documents" DROP CONSTRAINT "FK_2a48479983046484421a27e91a1"');
    await queryRunner.query('ALTER TABLE "notary_upload_documents" DROP CONSTRAINT "FK_c5f66edebacc345d308e0b7d43b"');
    await queryRunner.query('ALTER TABLE "companies" DROP CONSTRAINT "FK_3467e7c090f5955a30b786d1a05"');
    await queryRunner.query('ALTER TABLE "invoices" DROP CONSTRAINT "FK_6abcea98097ae84c138c1db301b"');
    await queryRunner.query('ALTER TABLE "invoices" DROP CONSTRAINT "FK_c05dff85c4f90296070a11f14ae"');
    await queryRunner.query('ALTER TABLE "invoices" DROP CONSTRAINT "FK_42385e42f092f26bd38df549717"');
    await queryRunner.query('ALTER TABLE "transactions" DROP CONSTRAINT "FK_5b40f57b6820cf43cce3c6bc23b"');
    await queryRunner.query('ALTER TABLE "transactions" DROP CONSTRAINT "FK_45d15fec5339cf2b44ffd4c7213"');
    await queryRunner.query('ALTER TABLE "transactions" DROP CONSTRAINT "FK_0088fd11d7d79f73d8824a10fcc"');
    await queryRunner.query('ALTER TABLE "transactions" DROP CONSTRAINT "FK_361b4545aafa33ae00d8630295c"');
    await queryRunner.query('ALTER TABLE "transaction_types" DROP CONSTRAINT "FK_b9293a520868ff38db8995525c1"');
    await queryRunner.query('ALTER TABLE "transaction_types" DROP CONSTRAINT "FK_0352a1186b8b9e6ad3dada8f1e4"');
    await queryRunner.query('ALTER TABLE "price_settings" DROP CONSTRAINT "FK_c82914b651cd3dc1c061823f3bf"');
    await queryRunner.query('ALTER TABLE "price_settings" DROP CONSTRAINT "FK_34297212d695cd3f7e1c2e72c56"');
    await queryRunner.query('ALTER TABLE "price_settings" DROP CONSTRAINT "FK_80b460c93cb3efcdbb25a037af1"');
    await queryRunner.query('ALTER TABLE "price_settings" DROP CONSTRAINT "FK_cd6cce16075aa20c4966493ffa1"');
    await queryRunner.query('ALTER TABLE "logger" DROP CONSTRAINT "FK_063112e212e4d841f4c7cedc269"');
    await queryRunner.query('ALTER TABLE "logger" DROP CONSTRAINT "FK_d098b332bed5ba06e67033e603f"');
    await queryRunner.query('ALTER TABLE "locations" DROP CONSTRAINT "FK_4f97374ec57955950cf6ab13326"');
    await queryRunner.query('ALTER TABLE "users_locations" DROP CONSTRAINT "FK_bd324a2253146b81547e5f3d9df"');
    await queryRunner.query('ALTER TABLE "users_locations" DROP CONSTRAINT "FK_a3338bbb9872375fa528508c8f5"');
    await queryRunner.query('ALTER TABLE "documents" DROP CONSTRAINT "FK_db9157d0ba4b49bc5c1746f0592"');
    await queryRunner.query('ALTER TABLE "documents" DROP CONSTRAINT "FK_c7481daf5059307842edef74d73"');
    await queryRunner.query('ALTER TABLE "payments" DROP CONSTRAINT "FK_563a5e248518c623eebd987d43e"');
    await queryRunner.query('ALTER TABLE "invoice_details" DROP CONSTRAINT "FK_a03bfd12b2324d6799447862552"');
    await queryRunner.query('ALTER TABLE "invoice_details" DROP CONSTRAINT "FK_2da75e038c5b463f19965b4c739"');
    await queryRunner.query('DROP INDEX "IDX_14d103c30260949134aa074a63"');
    await queryRunner.query('DROP INDEX "IDX_05b015553a885e0c5283c24b71"');
    await queryRunner.query('DROP TABLE "appointments_files"');
    await queryRunner.query('DROP INDEX "IDX_de6a72c82a81866895dc8f9c77"');
    await queryRunner.query('DROP INDEX "IDX_76bd2d4f8df8a8e46ec177bae2"');
    await queryRunner.query('DROP TABLE "appointments_signatories"');
    await queryRunner.query('DROP INDEX "IDX_ca514ef7d6b7cc5a88fde84d37"');
    await queryRunner.query('DROP INDEX "IDX_c562c1d79d22fe06673cc0c6c5"');
    await queryRunner.query('DROP TABLE "notary_service_types"');
    await queryRunner.query('DROP INDEX "IDX_ed3209b9229f0c70e8d912af54"');
    await queryRunner.query('DROP INDEX "IDX_d2bea6984a776b1de97cbb560f"');
    await queryRunner.query('DROP TABLE "messages_files"');
    await queryRunner.query('DROP INDEX "IDX_d78e873c2e2700efaea510b913"');
    await queryRunner.query('DROP INDEX "IDX_d7b3496631a32a7b9f5aa40054"');
    await queryRunner.query('DROP TABLE "companies_service_types"');
    await queryRunner.query('DROP INDEX "IDX_9a0bfebf045483a3c4bc88d874"');
    await queryRunner.query('DROP INDEX "IDX_c9f5ff959a906389bfb4866304"');
    await queryRunner.query('DROP TABLE "transactions_signatories"');
    await queryRunner.query('DROP INDEX "IDX_52e2dc9c8af7afef3091892c0a"');
    await queryRunner.query('DROP INDEX "IDX_68ca4570db9585984a015ecc3a"');
    await queryRunner.query('DROP TABLE "transactions_assigners"');
    await queryRunner.query('DROP TABLE "user_ratings"');
    await queryRunner.query('DROP TABLE "user_favorites"');
    await queryRunner.query('DROP TABLE "appointments"');
    await queryRunner.query('DROP TYPE "appointment_auto_assign_status_enum"');
    await queryRunner.query('DROP TYPE "appointment_document_status_enum"');
    await queryRunner.query('DROP TYPE "appointment_type_enum"');
    await queryRunner.query('DROP TYPE "appointment_status_enum"');
    await queryRunner.query('DROP TABLE "appointment_assignments"');
    await queryRunner.query('DROP TYPE "assignment_status_enum"');
    await queryRunner.query('DROP TABLE "negotiation"');
    await queryRunner.query('DROP TYPE "negotiation_status_enum"');
    await queryRunner.query('DROP TABLE "users"');
    await queryRunner.query('DROP TYPE "user_backup_status_enum"');
    await queryRunner.query('DROP TYPE "company_roles_enum"');
    await queryRunner.query('DROP TYPE "user_status_enum"');
    await queryRunner.query('DROP TYPE "users_role_enum"');
    await queryRunner.query('DROP TABLE "workdays"');
    await queryRunner.query('DROP TYPE "workdays_day_enum"');
    await queryRunner.query('DROP TABLE "worktimes"');
    await queryRunner.query('DROP TABLE "tokens"');
    await queryRunner.query('DROP TABLE "emails"');
    await queryRunner.query('DROP TABLE "contacts"');
    await queryRunner.query('DROP TYPE "contacts_number_type_enum"');
    await queryRunner.query('DROP TABLE "user_to_groups"');
    await queryRunner.query('DROP TABLE "user_groups"');
    await queryRunner.query('DROP TABLE "user_reviews"');
    await queryRunner.query('DROP TYPE "review_status_enum"');
    await queryRunner.query('DROP TABLE "chat_relations"');
    await queryRunner.query('DROP TABLE "chat_rooms"');
    await queryRunner.query('DROP TABLE "messages"');
    await queryRunner.query('DROP TYPE "message_status_enum"');
    await queryRunner.query('DROP TABLE "files"');
    await queryRunner.query('DROP TABLE "returned_document_feedbacks"');
    await queryRunner.query('DROP TYPE "returned_document_feedback_status_enum"');
    await queryRunner.query('DROP TABLE "notary_upload_documents"');
    await queryRunner.query('DROP TABLE "companies"');
    await queryRunner.query('DROP TABLE "invoices"');
    await queryRunner.query('DROP TYPE "invoice_type_enum"');
    await queryRunner.query('DROP TABLE "transactions"');
    await queryRunner.query('DROP TYPE "trans_status_enum"');
    await queryRunner.query('DROP TABLE "transaction_types"');
    await queryRunner.query('DROP TABLE "price_settings"');
    await queryRunner.query('DROP TABLE "service_types"');
    await queryRunner.query('DROP TABLE "prices"');
    await queryRunner.query('DROP TABLE "logger"');
    await queryRunner.query('DROP TYPE "activity_log_enum"');
    await queryRunner.query('DROP TYPE "log_type_enum"');
    await queryRunner.query('DROP TYPE "log_level_enum"');
    await queryRunner.query('DROP TABLE "locations"');
    await queryRunner.query('DROP TABLE "users_locations"');
    await queryRunner.query('DROP TABLE "documents"');
    await queryRunner.query('DROP TYPE "document_status_enum"');
    await queryRunner.query('DROP TYPE "document_sub_type_enum"');
    await queryRunner.query('DROP TYPE "documents_type_enum"');
    await queryRunner.query('DROP TABLE "payments"');
    await queryRunner.query('DROP TYPE "payment_method_enum"');
    await queryRunner.query('DROP TABLE "invoice_details"');
  }
}
