import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddCityDepartamentoToCustomers1700000000001 implements MigrationInterface {
  name = 'AddCityDepartamentoToCustomers1700000000001';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // city and departamento are now defined in InitialSchema as NOT NULL,
    // so this migration is a no-op. Kept for migration history compatibility.
    const hasCity = await queryRunner.hasColumn('customers', 'city');
    const hasDepartamento = await queryRunner.hasColumn('customers', 'departamento');
    if (!hasCity) {
      await queryRunner.query(`ALTER TABLE "customers" ADD "city" character varying NOT NULL`);
    }
    if (!hasDepartamento) {
      await queryRunner.query(`ALTER TABLE "customers" ADD "departamento" character varying NOT NULL`);
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const hasDepartamento = await queryRunner.hasColumn('customers', 'departamento');
    const hasCity = await queryRunner.hasColumn('customers', 'city');
    if (hasDepartamento) {
      await queryRunner.query(`ALTER TABLE "customers" DROP COLUMN "departamento"`);
    }
    if (hasCity) {
      await queryRunner.query(`ALTER TABLE "customers" DROP COLUMN "city"`);
    }
  }
}
