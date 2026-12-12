import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductOrm } from './adapters/out/persistence/product.orm-entity.js';
import { TransactionOrm } from './adapters/out/persistence/transaction.orm-entity.js';
import { CustomerOrm } from './adapters/out/persistence/customer.orm-entity.js';
import { DeliveryOrm } from './adapters/out/persistence/delivery.orm-entity.js';
import { ApiIdempotencyOrm } from './adapters/out/persistence/api-idempotency.orm-entity.js';
import { TypeOrmProductRepository } from './adapters/out/persistence/product.repository.js';
import { TypeOrmTransactionRepository } from './adapters/out/persistence/transaction.repository.js';
import { TypeOrmCustomerRepository } from './adapters/out/persistence/customer.repository.js';
import { TypeOrmDeliveryRepository } from './adapters/out/persistence/delivery.repository.js';
import { ApiIdempotencyRepository } from './adapters/out/persistence/api-idempotency.repository.js';
import { WompiModule } from './adapters/out/wompi/wompi.module.js';
import { WompiTransactionsService } from './adapters/out/wompi/wompi-transactions.service.js';
import { SeedService } from './adapters/out/persistence/seed.service.js';
import { AntiFraudService } from './adapters/out/persistence/anti-fraud.service.js';
import { IdempotencyService } from './application/services/idempotency.service.js';
import { CreateTransactionUseCase } from './application/create-transaction.use-case.js';
import { ProcessWompiPaymentUseCase } from './application/process-payment.use-case.js';
import { TransactionsController } from './adapters/in/transactions.controller.js';
import { ProductsController } from './adapters/in/products.controller.js';
import {
  PRODUCT_REPOSITORY,
  TRANSACTION_REPOSITORY,
  CUSTOMER_REPOSITORY,
  DELIVERY_REPOSITORY,
  WOMPI_GATEWAY,
  API_IDEMPOTENCY_REPOSITORY,
} from './domain/ports.js';

@Module({
  imports: [
    ConfigModule,
    TypeOrmModule.forFeature([
      ProductOrm,
      TransactionOrm,
      CustomerOrm,
      DeliveryOrm,
      ApiIdempotencyOrm,
    ]),
    WompiModule,
  ],
  providers: [
    {
      provide: PRODUCT_REPOSITORY,
      useClass: TypeOrmProductRepository,
    },
    {
      provide: TRANSACTION_REPOSITORY,
      useClass: TypeOrmTransactionRepository,
    },
    {
      provide: CUSTOMER_REPOSITORY,
      useClass: TypeOrmCustomerRepository,
    },
    {
      provide: DELIVERY_REPOSITORY,
      useClass: TypeOrmDeliveryRepository,
    },
    {
      provide: API_IDEMPOTENCY_REPOSITORY,
      useClass: ApiIdempotencyRepository,
    },
    {
      provide: WOMPI_GATEWAY,
      useExisting: WompiTransactionsService,
    },
    SeedService,
    AntiFraudService,
    IdempotencyService,
    CreateTransactionUseCase,
    ProcessWompiPaymentUseCase,
  ],
  controllers: [TransactionsController, ProductsController],
  exports: [
    SeedService,
    CreateTransactionUseCase,
    ProcessWompiPaymentUseCase,
    CUSTOMER_REPOSITORY,
    DELIVERY_REPOSITORY,
  ],
})
export class PaymentsModule {}
