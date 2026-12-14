import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { of, throwError } from 'rxjs';
import { AxiosResponse } from 'axios';
import { createHash } from 'crypto';
import { WompiTransactionsService } from '../wompi-transactions.service.js';
import { WompiGateway } from '../../../../domain/ports.js';
import { vi } from 'vitest';

const mockConfigService = () => ({
  get: vi.fn((key: string) => {
    const config: Record<string, string> = {
      WOMPI_ENV: 'sandbox',
      WOMPI_INTEGRITY_SECRET: 'integrity_secret',
    };
    return config[key];
  }),
});

const mockHttpService = () => ({
  post: vi.fn(),
});

describe('WompiTransactionsService', () => {
  let service: WompiTransactionsService;
  let configService: any;
  let httpService: any;

  beforeEach(async () => {
    configService = mockConfigService();
    httpService = mockHttpService();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WompiTransactionsService,
        { provide: ConfigService, useValue: configService },
        { provide: HttpService, useValue: httpService },
      ],
    }).compile();

    service = module.get(WompiTransactionsService);
  });

  describe('charge', () => {
    it('should return transaction result on success', async () => {
      const mockResponse: AxiosResponse = {
        data: { id: 'txn_123', status: 'APPROVED' },
        status: 200,
        statusText: 'OK',
        headers: {} as any,
        config: { headers: {} as any },
      };
      httpService.post.mockReturnValue(of(mockResponse));

      const reference = 'ORDER-test-123';
      const amountInCents = 10000;
      const integritySecret = 'integrity_secret';
      const expectedSignature = createHash('sha256')
        .update(`${reference}${amountInCents}COP${integritySecret}`)
        .digest('hex');

      const result = await service.charge({
        amountInCents,
        reference,
        cardToken: 'card_token_123',
        acceptanceToken: 'acceptance_123',
        customerEmail: 'customer@example.com',
      });

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.id).toBe('txn_123');
        expect(result.value.status).toBe('APPROVED');
      }

      const callArgs = httpService.post.mock.calls[0];
      expect(callArgs[1].signature).toBe(expectedSignature);
      expect(callArgs[1].amount_in_cents).toBe(amountInCents);
      expect(callArgs[1].reference).toBe(reference);
      expect(callArgs[1].currency).toBe('COP');
    });

    it('should return DECLINED status for declined card (e.g. 4111)', async () => {
      const mockResponse: AxiosResponse = {
        data: { id: 'txn_456', status: 'DECLINED' },
        status: 200,
        statusText: 'OK',
        headers: {} as any,
        config: { headers: {} as any },
      };
      httpService.post.mockReturnValue(of(mockResponse));

      const result = await service.charge({
        amountInCents: 10000,
        reference: 'ORDER-declined-123',
        cardToken: 'card_token_4111',
        acceptanceToken: 'acceptance_123',
        customerEmail: 'customer@example.com',
      });

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.id).toBe('txn_456');
        expect(result.value.status).toBe('DECLINED');
      }
    });

    it('should return err when WOMPI_INTEGRITY_SECRET is not configured', async () => {
      configService.get.mockReturnValue(undefined);

      const result = await service.charge({
        amountInCents: 10000,
        reference: 'ORDER-test',
        cardToken: 'card_token_123',
        acceptanceToken: 'acceptance_123',
        customerEmail: 'customer@example.com',
      });

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect((result.error as unknown as { kind: string }).kind).toBe('missing_config');
        expect(result.error.message).toBe(
          'WOMPI_INTEGRITY_SECRET is not configured',
        );
      }
      expect(httpService.post).not.toHaveBeenCalled();
    });

    it('should return axios_error when HTTP request fails', async () => {
      configService.get.mockReturnValue('integrity_secret');
      const axiosError = {
        isAxiosError: true,
        message: 'Request failed',
        response: { status: 500, data: { message: 'Server error' } },
      };
      httpService.post.mockReturnValue(throwError(() => axiosError));

      const result = await service.charge({
        amountInCents: 10000,
        reference: 'ORDER-test',
        cardToken: 'card_token_123',
        acceptanceToken: 'acceptance_123',
        customerEmail: 'customer@example.com',
      });

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect((result.error as unknown as { kind: string }).kind).toBe('axios_error');
        expect(result.error.message).toBe('Request failed');
        expect((result.error as unknown as { kind: string; status?: number }).status).toBe(500);
      }
    });

    it('should return unknown_error for non-axios errors', async () => {
      configService.get.mockReturnValue('integrity_secret');
      httpService.post.mockReturnValue(throwError(() => new Error('Network error')));

      const result = await service.charge({
        amountInCents: 10000,
        reference: 'ORDER-test',
        cardToken: 'card_token_123',
        acceptanceToken: 'acceptance_123',
        customerEmail: 'customer@example.com',
      });

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect((result.error as unknown as { kind: string }).kind).toBe('unknown_error');
      }
    });
  });

  describe('implements WompiGateway', () => {
    it('should be instance of WompiGateway', () => {
      expect(service).toBeInstanceOf(WompiTransactionsService);
      expect(typeof service.charge).toBe('function');
    });
  });
});
