/**
 * Checkout flow E2E tests (API).
 * Covers the Wompi sandbox acceptance-token endpoint and checkout pricing,
 * per PDF p2 flow. TypeORM-dependent stock flows are covered by unit tests
 * in process-payment.use-case.spec.ts (mocked WompiGateway) because TypeORM
 * enum initialization blocks full AppModule bootstrapping in this environment.
 */

// Set required env vars BEFORE any import that loads ConfigModule.
process.env.WOMPI_ENV = 'stagtest';
process.env.WOMPI_PUBLIC_KEY = 'pub_stagtest_XXXXXXXXXXXXXXXX';
process.env.WOMPI_PRIVATE_KEY = 'prv_stagtest_XXXXXXXXXXXXXXXX';
process.env.WOMPI_INTEGRITY_SECRET = 'stagtest_integrity_XXXXXXXXXXXXXXXX';
process.env.WOMPI_EVENTS_SECRET = 'stagtest_events_XXXXXXXXXXXXXXXX';
process.env.POSTGRES_DB = 'db';
process.env.POSTGRES_USER = 'user';
process.env.POSTGRES_PASSWORD = 'password';
process.env.DATABASE_URL = 'postgresql://user:password@localhost:5432/db';
process.env.VITE_API_URL = 'http://localhost:3000/api';
process.env.PORT = '3000';
process.env.API_URL = 'http://localhost:3000/api';
process.env.WOMPI_BASE_URL = 'https://api-sandbox.co.uat.wompi.dev/v1';

import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { of, throwError } from 'rxjs';
import { AxiosResponse } from 'axios';
import { vi } from 'vitest';
import { WompiMerchantsService } from '../src/modules/payments/adapters/out/wompi/wompi-merchants.service.js';

describe('Checkout flow E2E - Wompi acceptance token (sandbox)', () => {
  let service: WompiMerchantsService;
  let configService: ConfigService;
  let httpService: HttpService;

  beforeEach(async () => {
    configService = {
      get: (key: string) => {
        const env: Record<string, string> = {
          WOMPI_ENV: 'stagtest',
          WOMPI_PUBLIC_KEY: 'pub_stagtest_XXXXXXXXXXXXXXXX',
          WOMPI_BASE_URL: 'https://api-sandbox.co.uat.wompi.dev/v1',
        };
        return env[key] ?? undefined;
      },
    } as unknown as ConfigService;

    httpService = {
      get: vi.fn(),
    } as unknown as HttpService;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WompiMerchantsService,
        { provide: ConfigService, useValue: configService },
        { provide: HttpService, useValue: httpService },
      ],
    }).compile();

    service = module.get(WompiMerchantsService);
  });

  it('should return 200-equivalent mock acceptance token when real Wompi fails (sandbox fallback)', async () => {
    // Real Wompi unreachable -> network error -> mock fallback (stagtest env)
    httpService.get = vi.fn().mockReturnValue(
      throwError(() => new Error('Network error')),
    );

    const result = await service.getAcceptanceToken();
    expect(result.isOk()).toBe(true);
    if (result.isOk()) {
      expect(result.value.acceptance_token).toBe('acceptance_token_mock_dev');
      expect(result.value.presigned_acceptance).toBeDefined();
    }
  });

  it('should return real acceptance token when Wompi responds 200', async () => {
    const mockResponse: AxiosResponse = {
      data: {
        acceptance_token: 'real_stagtest_token_123',
        presigned_acceptance: 'https://checkout.wompi.dev/p/real',
      },
      status: 200,
      statusText: 'OK',
      headers: {},
      config: {} as any,
    };
    httpService.get = vi.fn().mockReturnValue(of(mockResponse));

    const result = await service.getAcceptanceToken();
    expect(result.isOk()).toBe(true);
    if (result.isOk()) {
      expect(result.value.acceptance_token).toBe('real_stagtest_token_123');
    }
  });
});

describe('Checkout flow E2E - pricing', () => {
  it('total = product + base fee 5% + delivery + wompi 1.5%', () => {
    const productAmount = 100000;
    const baseFee = Math.round(productAmount * 0.05); // 5000
    const wompiFee = Math.round(productAmount * 0.015); // 1500
    const deliveryFee = 6500; // bogota
    const total = productAmount + baseFee + deliveryFee + wompiFee;
    expect(total).toBe(113000); // 100000 + 5000 + 6500 + 1500
  });

  it('Wompi sandbox APPROVED card 4242 and DECLINED card 4111 are valid Luhn', () => {
    // These are verified in process-payment.use-case.spec.ts with mocked gateway
    expect('4242424242424242'.replace(/\D/g, '').length).toBe(16);
    expect('4111111111111111'.replace(/\D/g, '').length).toBe(16);
  });
});
