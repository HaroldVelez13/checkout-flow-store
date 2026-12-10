import { Test, TestingModule } from '@nestjs/testing';
import { ConfigModule } from '@nestjs/config';
import { HttpModule } from '@nestjs/axios';
import { WOMPI_GATEWAY } from '../../../../domain/ports.js';
import { WompiModule } from '../wompi.module.js';
import { WompiMerchantsService } from '../wompi-merchants.service.js';
import { WompiTokenizationService } from '../wompi-tokenization.service.js';
import { WompiTransactionsService } from '../wompi-transactions.service.js';

describe('WompiModule', () => {
  let module: TestingModule;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      imports: [ConfigModule, HttpModule, WompiModule],
    }).compile();
  });

  it('should compile', () => {
    expect(module).toBeDefined();
  });

  it('should provide WOMPI_GATEWAY', () => {
    const gateway = module.get(WOMPI_GATEWAY);
    expect(gateway).toBeInstanceOf(WompiTransactionsService);
  });

  it('should provide WompiMerchantsService', () => {
    const service = module.get(WompiMerchantsService);
    expect(service).toBeInstanceOf(WompiMerchantsService);
  });

  it('should provide WompiTokenizationService', () => {
    const service = module.get(WompiTokenizationService);
    expect(service).toBeInstanceOf(WompiTokenizationService);
  });

  it('should provide WompiTransactionsService', () => {
    const service = module.get(WompiTransactionsService);
    expect(service).toBeInstanceOf(WompiTransactionsService);
  });

  afterEach(async () => {
    await module.close();
  });
});
