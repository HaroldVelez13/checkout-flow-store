import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { of } from 'rxjs';
import { AxiosResponse } from 'axios';
import { createHash } from 'crypto';
import { WompiMerchantsService } from '../wompi-merchants.service.js';
import { WompiTokenizationService } from '../wompi-tokenization.service.js';
import { WompiTransactionsService } from '../wompi-transactions.service.js';

const mockConfig = (overrides: Record<string, unknown> = {}) => ({
  get: (key: string, defaultValue?: unknown) => {
    const values: Record<string, unknown> = {
      WOMPI_ENV: 'sandbox',
      WOMPI_PUBLIC_KEY: 'pub_test_key',
      WOMPI_PRIVATE_KEY: 'priv_test_key',
      WOMPI_INTEGRITY_SECRET: 'integrity_secret',
      WOMPI_EVENTS_SECRET: 'events_secret',
      ...overrides,
    };
    return values[key] ?? defaultValue;
  },
});

type MockHttpService = {
  post: (url: string, payload: unknown) => unknown;
  get: (url: string) => unknown;
  lastPostPayload: unknown | null;
  lastPostPayloadValue: unknown | null;
};

const mockHttpService = (responseData: unknown, status = 200): MockHttpService => {
  const response = {
    data: responseData,
    status,
    statusText: 'OK',
    headers: {},
    config: {},
  } as unknown as AxiosResponse;
  let lastPostPayload: unknown | null = null;
  return {
    post: (_url: string, payload: unknown) => {
      lastPostPayload = payload;
      return of(response);
    },
    get: () => of(response),
    get lastPostPayloadValue() {
      return lastPostPayload;
    },
    lastPostPayload,
  };
};

describe('Wompi adapter', () => {
  describe('WompiMerchantsService', () => {
    it('should return acceptance_token from merchants endpoint', async () => {
      const responseData = {
        acceptance_token: 'acceptance_123',
        presigned_acceptance: 'presigned_456',
      };
      const httpMock = mockHttpService(responseData);
      const module: TestingModule = await Test.createTestingModule({
        providers: [
          WompiMerchantsService,
          { provide: ConfigService, useValue: mockConfig() },
          { provide: HttpService, useValue: httpMock },
        ],
      }).compile();

      const service = module.get(WompiMerchantsService);
      const result = await service.getAcceptanceToken();

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.acceptance_token).toBe('acceptance_123');
        expect(result.value.presigned_acceptance).toBe('presigned_456');
      }
    });
  });

  describe('WompiTokenizationService', () => {
    it('should return token id from tokenization endpoint', async () => {
      const responseData = { id: 'card_token_789' };
      const httpMock = mockHttpService(responseData);
      const module: TestingModule = await Test.createTestingModule({
        providers: [
          WompiTokenizationService,
          { provide: ConfigService, useValue: mockConfig() },
          { provide: HttpService, useValue: httpMock },
        ],
      }).compile();

      const service = module.get(WompiTokenizationService);
      const result = await service.createCardToken({
        number: '4242424242424242',
        cvc: '123',
        exp_month: '12',
        exp_year: '30',
        card_holder: 'JOHN DOE',
      });

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value).toBe('card_token_789');
      }
    });
  });

  describe('WompiTransactionsService', () => {
    it('should build correct SHA256 signature for transactions', async () => {
      const responseData = { id: 'txn_123', status: 'APPROVED' };
      const httpMock = mockHttpService(responseData);
      const module: TestingModule = await Test.createTestingModule({
        providers: [
          WompiTransactionsService,
          { provide: ConfigService, useValue: mockConfig() },
          { provide: HttpService, useValue: httpMock },
        ],
      }).compile();

      const service = module.get(WompiTransactionsService);

      const reference = 'ORDER-test-123';
      const amountInCents = 10000;
      const integritySecret = 'integrity_secret';
      const expectedSignature = createHash('sha256')
        .update(`${reference}${amountInCents}COP${integritySecret}`)
        .digest('hex');

      const result = await service.charge({
        amountInCents,
        reference,
        cardToken: 'card_token_789',
        acceptanceToken: 'acceptance_123',
        customerEmail: 'customer@example.com',
      });

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.id).toBe('txn_123');
        expect(result.value.status).toBe('APPROVED');
      }

      // Verify the signature was sent correctly in the payload
      const payload = httpMock.lastPostPayloadValue as Record<string, unknown>;
      expect(payload.signature).toBe(expectedSignature);
      expect(payload.amount_in_cents).toBe(amountInCents);
      expect(payload.reference).toBe(reference);
      expect(payload.currency).toBe('COP');
    });
  });
});
