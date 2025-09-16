import type { MigrationInterface, QueryRunner } from 'typeorm';

export class Notary1750205800552 implements MigrationInterface {
  name = 'Notary1750205800552';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE "users" ADD "notification_settings" jsonb DEFAULT \'{"devices":[]}\'');
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE "users" DROP COLUMN "notification_settings"');
  }
}
