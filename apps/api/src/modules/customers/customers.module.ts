import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PaymentsModule } from '../payments/payments.module.js';
import { CustomersController } from './adapters/in/customers.controller.js';

@Module({
  imports: [ConfigModule, PaymentsModule],
  controllers: [CustomersController],
  exports: [],
})
export class CustomersModule {}
