import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { of, throwError } from 'rxjs';
import { AxiosResponse } from 'axios';
import { WompiTokenizationService } from '../wompi-tokenization.service.js';
import { vi, type Mocked } from 'vitest';

const mockConfigService = () => ({
  get: vi.fn((key: string) => {
    const config: Record<string, string> = {
      WOMPI_ENV: 'sandbox',
      WOMPI_PUBLIC_KEY: 'pk_test_key',
    };
    return config[key];
  }),
});

const mockHttpService = () => ({
  post: vi.fn(),
});

describe('WompiTokenizationService', () => {
  let service: WompiTokenizationService;
  let configService: Mocked<ConfigService>;
  let httpService: Mocked<HttpService>;

  beforeEach(async () => {
    configService = mockConfigService() as unknown as Mocked<ConfigService>;
    httpService = mockHttpService() as unknown as Mocked<HttpService>;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WompiTokenizationService,
        { provide: ConfigService, useValue: configService },
        { provide: HttpService, useValue: httpService },
      ],
    }).compile();

    service = module.get(WompiTokenizationService);
  });

  describe('createCardToken', () => {
    it('should return card token on success', async () => {
      const mockResponse: AxiosResponse = {
        data: { id: 'card_token_123' },
        status: 200,
        statusText: 'OK',
        headers: {} as any,
        config: { headers: {} as any },
      };
      httpService.post.mockReturnValue(of(mockResponse));

      const result = await service.createCardToken({
        number: '4111111111111111',
        cvc: '123',
        exp_month: '12',
        exp_year: '30',
        card_holder: 'JOHN DOE',
      });

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value).toBe('card_token_123');
      }
    });

    it('should return err when WOMPI_PUBLIC_KEY is not configured', async () => {
      configService.get.mockReturnValue(undefined);

      const result = await service.createCardToken({
        number: '4111111111111111',
        cvc: '123',
        exp_month: '12',
        exp_year: '30',
        card_holder: 'JOHN DOE',
      });

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect((result.error as unknown as { kind: string }).kind).toBe('missing_config');
        expect(result.error.message).toBe('WOMPI_PUBLIC_KEY is not configured');
      }
      expect(httpService.post).not.toHaveBeenCalled();
    });

    it('should return axios_error when HTTP request fails', async () => {
      configService.get.mockReturnValue('pk_test_key');
      const axiosError = {
        isAxiosError: true,
        message: 'Request failed',
        response: { status: 500, data: { message: 'Server error' } },
      };
      httpService.post.mockReturnValue(throwError(() => axiosError));

      const result = await service.createCardToken({
        number: '4111111111111111',
        cvc: '123',
        exp_month: '12',
        exp_year: '30',
        card_holder: 'JOHN DOE',
      });

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect((result.error as unknown as { kind: string }).kind).toBe('axios_error');
        expect(result.error.message).toBe('Request failed');
        expect(result.error.status).toBe(500);
      }
    });

    it('should return unknown_error for non-axios errors', async () => {
      configService.get.mockReturnValue('pk_test_key');
      httpService.post.mockReturnValue(throwError(() => new Error('Network error')));

      const result = await service.createCardToken({
        number: '4111111111111111',
        cvc: '123',
        exp_month: '12',
        exp_year: '30',
        card_holder: 'JOHN DOE',
      });

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect((result.error as unknown as { kind: string }).kind).toBe('unknown_error');
      }
    });
  });
});
