import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PaymentsModule } from '../payments/payments.module.js';
import { DeliveriesController } from './adapters/in/deliveries.controller.js';

@Module({
  imports: [ConfigModule, PaymentsModule],
  controllers: [DeliveriesController],
  exports: [],
})
export class DeliveriesModule {}
