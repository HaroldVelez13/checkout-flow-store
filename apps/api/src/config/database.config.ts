import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { InitialSchema1700000000000 } from '../migrations/1700000000000-InitialSchema.js';
import { AddCityDepartamentoToCustomers1700000000001 } from '../migrations/1700000000001-AddCityDepartamentoToCustomers.js';
import { ProductOrm } from '../modules/payments/adapters/out/persistence/product.orm-entity.js';
import { TransactionOrm } from '../modules/payments/adapters/out/persistence/transaction.orm-entity.js';
import { CustomerOrm } from '../modules/payments/adapters/out/persistence/customer.orm-entity.js';
import { DeliveryOrm } from '../modules/payments/adapters/out/persistence/delivery.orm-entity.js';
import { ApiIdempotencyOrm } from '../modules/payments/adapters/out/persistence/api-idempotency.orm-entity.js';

export function getDatabaseConfig(
  configService: ConfigService,
): TypeOrmModuleOptions {
  return {
    type: 'postgres',
    url: configService.get('DATABASE_URL'),
    entities: [
      ProductOrm,
      TransactionOrm,
      CustomerOrm,
      DeliveryOrm,
      ApiIdempotencyOrm,
    ],
    migrations: [InitialSchema1700000000000, AddCityDepartamentoToCustomers1700000000001],
    migrationsRun: true,
    synchronize: false,
    logging: false,
    extra: {},
  };
}
