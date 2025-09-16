import type { MigrationInterface, QueryRunner } from 'typeorm';

export class Notary1750676958103 implements MigrationInterface {
  name = 'Notary1750676958103';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE "files" ADD "order" integer');
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE "files" DROP COLUMN "order"');
  }
}
