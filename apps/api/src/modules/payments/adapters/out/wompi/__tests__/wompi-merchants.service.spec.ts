import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { of, throwError } from 'rxjs';
import { AxiosResponse } from 'axios';
import { WompiMerchantsService } from '../wompi-merchants.service.js';
import { vi, type Mocked } from 'vitest';

const mockConfigService = () => ({
  get: vi.fn((key: string) => {
    const config: Record<string, string> = {
      WOMPI_ENV: 'production',
      WOMPI_PUBLIC_KEY: 'pk_test_key',
    };
    return config[key];
  }),
});

const mockHttpService = () => ({
  get: vi.fn(),
});

describe('WompiMerchantsService', () => {
  let service: WompiMerchantsService;
  let configService: Mocked<ConfigService>;
  let httpService: Mocked<HttpService>;

  beforeEach(async () => {
    configService = mockConfigService() as unknown as Mocked<ConfigService>;
    httpService = mockHttpService() as unknown as Mocked<HttpService>;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WompiMerchantsService,
        { provide: ConfigService, useValue: configService },
        { provide: HttpService, useValue: httpService },
      ],
    }).compile();

    service = module.get(WompiMerchantsService);
  });

  describe('getAcceptanceToken', () => {
    it('should return acceptance token on success', async () => {
      const mockResponse: AxiosResponse = {
        data: {
          acceptance_token: 'accept_123',
          presigned_acceptance: 'presigned_456',
        },
        status: 200,
        statusText: 'OK',
        headers: {} as any,
        config: { headers: {} as any },
      };
      httpService.get.mockReturnValue(of(mockResponse));

      const result = await service.getAcceptanceToken();

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.acceptance_token).toBe('accept_123');
        expect(result.value.presigned_acceptance).toBe('presigned_456');
      }
      expect(httpService.get).toHaveBeenCalledWith(
        'https://api-sandbox.co.uat.wompi.dev/v1/merchants/pk_test_key',
      );
    });

    it('should return err when WOMPI_PUBLIC_KEY is not configured', async () => {
      configService.get.mockReturnValue(undefined);

      const result = await service.getAcceptanceToken();

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect((result.error as unknown as { kind: string }).kind).toBe('missing_config');
        expect(result.error.message).toBe('WOMPI_PUBLIC_KEY is not configured');
      }
      expect(httpService.get).not.toHaveBeenCalled();
    });

    it('should return axios_error when HTTP request fails', async () => {
      configService.get.mockReturnValue('pk_test_key');
      const axiosError = {
        isAxiosError: true,
        message: 'Request failed',
        response: { status: 500, data: { message: 'Server error' } },
      };
      httpService.get.mockReturnValue(throwError(() => axiosError));

      const result = await service.getAcceptanceToken();

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect((result.error as unknown as { kind: string }).kind).toBe('axios_error');
        expect(result.error.message).toBe('Request failed');
        expect(result.error.status).toBe(500);
      }
    });

    it('should return unknown_error for non-axios errors', async () => {
      configService.get.mockReturnValue('pk_test_key');
      httpService.get.mockReturnValue(throwError(() => new Error('Network error')));

      const result = await service.getAcceptanceToken();

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect((result.error as unknown as { kind: string }).kind).toBe('unknown_error');
      }
    });
  });
});
