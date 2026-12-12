import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HttpModule } from '@nestjs/axios';
import { WOMPI_GATEWAY } from '../../../domain/ports.js';
import { WompiMerchantsService } from './wompi-merchants.service.js';
import { WompiTokenizationService } from './wompi-tokenization.service.js';
import { WompiTransactionsService } from './wompi-transactions.service.js';
import { WompiController } from './wompi.controller.js';

@Module({
  imports: [ConfigModule, HttpModule],
  providers: [
    WompiMerchantsService,
    WompiTokenizationService,
    WompiTransactionsService,
    {
      provide: WOMPI_GATEWAY,
      useClass: WompiTransactionsService,
    },
  ],
  controllers: [WompiController],
  exports: [
    WompiMerchantsService,
    WompiTokenizationService,
    WompiTransactionsService,
    WOMPI_GATEWAY,
  ],
})
export class WompiModule {}
