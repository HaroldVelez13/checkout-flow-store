import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddCityDepartamentoToCustomers1700000000001 implements MigrationInterface {
  name = 'AddCityDepartamentoToCustomers1700000000001';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "customers" ADD "city" character varying`);
    await queryRunner.query(`ALTER TABLE "customers" ADD "departamento" character varying`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "customers" DROP COLUMN "departamento"`);
    await queryRunner.query(`ALTER TABLE "customers" DROP COLUMN "city"`);
  }
}
