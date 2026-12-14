import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1700000000000 implements MigrationInterface {
  name = 'InitialSchema1700000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);
    await queryRunner.query(`
      CREATE TYPE "transaction_status_enum" AS ENUM ('PENDING', 'APPROVED', 'DECLINED', 'FAILED', 'VOIDED')
    `);
    await queryRunner.query(`
      CREATE TYPE "delivery_status_enum" AS ENUM ('PENDING', 'SHIPPED', 'DELIVERED', 'FAILED')
    `);
    await queryRunner.query(`
      CREATE TABLE "products" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "name" character varying NOT NULL,
        "description" character varying NOT NULL DEFAULT '',
        "category" character varying NOT NULL DEFAULT '',
        "price" integer NOT NULL,
        "currency" character varying NOT NULL DEFAULT 'COP',
        "imageUrl" character varying NOT NULL DEFAULT '',
        "stock" integer NOT NULL,
        "reservedStock" integer NOT NULL DEFAULT 0,
        "version" integer NOT NULL DEFAULT 1,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        "deletedAt" TIMESTAMP,
        CONSTRAINT "PK_products" PRIMARY KEY ("id"),
        CONSTRAINT "CHK_stock_non_negative" CHECK ("stock" >= 0),
        CONSTRAINT "CHK_reservedStock_non_negative" CHECK ("reservedStock" >= 0)
      )
    `);
    await queryRunner.query(`
      CREATE UNIQUE INDEX "IDX_products_name_unique" ON "products" ("name")
    `);
    await queryRunner.query(`
      CREATE TABLE "customers" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "email" character varying NOT NULL,
        "name" character varying NOT NULL,
        "phone" character varying NOT NULL,
        "address" character varying NOT NULL,
        "city" character varying NOT NULL,
        "departamento" character varying NOT NULL,
        "version" integer NOT NULL DEFAULT 1,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_customers" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_customers_email" UNIQUE ("email")
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "transactions" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "reference" character varying NOT NULL,
        "amountInCents" bigint NOT NULL,
        "quantity" integer NOT NULL,
        "currency" character varying NOT NULL,
        "status" "transaction_status_enum" NOT NULL DEFAULT 'PENDING',
        "productId" uuid NOT NULL REFERENCES "products"("id"),
        "customerId" uuid REFERENCES "customers"("id"),
        "wompiId" character varying,
        "acceptanceToken" character varying,
        "version" integer NOT NULL DEFAULT 1,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_transactions" PRIMARY KEY ("id"),
        CONSTRAINT "CHK_amountInCents_positive" CHECK ("amountInCents" > 0),
        CONSTRAINT "UQ_transactions_reference" UNIQUE ("reference"),
        CONSTRAINT "FK_transactions_product" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE RESTRICT,
        CONSTRAINT "FK_transactions_customer" FOREIGN KEY ("customerId") REFERENCES "customers"("id") ON DELETE SET NULL
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "deliveries" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "transactionId" uuid NOT NULL REFERENCES "transactions"("id"),
        "customerId" uuid NOT NULL REFERENCES "customers"("id"),
        "address" character varying NOT NULL,
        "city" character varying NOT NULL,
        "departamento" character varying NOT NULL,
        "quantity" integer NOT NULL,
        "status" "delivery_status_enum" NOT NULL DEFAULT 'PENDING',
        "version" integer NOT NULL DEFAULT 1,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_deliveries" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_deliveries_transactionId" UNIQUE ("transactionId"),
        CONSTRAINT "FK_deliveries_transaction" FOREIGN KEY ("transactionId") REFERENCES "transactions"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_deliveries_customer" FOREIGN KEY ("customerId") REFERENCES "customers"("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "api_idempotency" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "idempotencyKey" character varying NOT NULL,
        "reference" character varying NOT NULL,
        "result" json NOT NULL,
        "status" character varying NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_api_idempotency" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      CREATE UNIQUE INDEX "IDX_api_idempotency_idempotencyKey_unique" ON "api_idempotency" ("idempotencyKey")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP INDEX "IDX_api_idempotency_idempotencyKey_unique"
    `);
    await queryRunner.query(`
      DROP TABLE "api_idempotency"
    `);
    await queryRunner.query(`
      DROP INDEX "IDX_deliveries_transactionId_unique"
    `);
    await queryRunner.query(`
      DROP TABLE "deliveries"
    `);
    await queryRunner.query(`
      DROP INDEX "UQ_transactions_reference"
    `);
    await queryRunner.query(`
      DROP TABLE "transactions"
    `);
    await queryRunner.query(`
      DROP INDEX "UQ_customers_email"
    `);
    await queryRunner.query(`
      DROP TABLE "customers"
    `);
    await queryRunner.query(`
      DROP INDEX "IDX_products_name_unique"
    `);
    await queryRunner.query(`
      DROP TABLE "products"
    `);
    await queryRunner.query(`
      DROP TYPE "delivery_status_enum"
    `);
    await queryRunner.query(`
      DROP TYPE "transaction_status_enum"
    `);
  }
}
