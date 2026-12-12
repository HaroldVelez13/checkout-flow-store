import {
  Injectable,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { AxiosResponse } from 'axios';
import { lastValueFrom } from 'rxjs';
import { err, ok, Result } from 'neverthrow';

export interface WompiMerchantResponse {
  acceptance_token: string;
  presigned_acceptance: string;
}

export interface WompiError {
  kind: string;
  message: string;
  status?: number;
}

const MOCK_ACCEPTANCE_TOKEN = 'acceptance_token_mock_dev';
const MOCK_PERMALINK = 'https://checkout.wompi.dev/p/mock-dev';

@Injectable()
export class WompiMerchantsService {
  private readonly baseUrl: string;
  private readonly env: string;
  private readonly logger = new Logger(WompiMerchantsService.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly httpService: HttpService,
  ) {
    this.env = this.configService.get('WOMPI_ENV', 'sandbox');
    const configured = this.configService.get('WOMPI_BASE_URL');
    // Use WOMPI_BASE_URL env var as primary; fall back to the real UAT sandbox URL
    // from PDF Test tools page 5: https://api-sandbox.co.uat.wompi.dev/v1
    const baseUrl = (configured || 'https://api-sandbox.co.uat.wompi.dev/v1').replace(
      /\/v1\/?$/,
      '',
    );
    this.baseUrl = baseUrl;
  }

  async getAcceptanceToken(): Promise<Result<WompiMerchantResponse, WompiError>> {
    const publicKey = this.configService.get('WOMPI_PUBLIC_KEY');
    if (!publicKey) {
      return err({
        kind: 'missing_config',
        message: 'WOMPI_PUBLIC_KEY is not configured',
      });
    }

    const url = `${this.baseUrl}/v1/merchants/${publicKey}`;

    try {
      const response: AxiosResponse = await lastValueFrom(
        this.httpService.get(url),
      );
      const data = response.data;
      return ok({
        acceptance_token: data.acceptance_token,
        presigned_acceptance: data.presigned_acceptance,
      });
    } catch (error: unknown) {
      // Real Wompi failed. In dev environments, fall back to mock token so
      // checkout flow is unblocked while still trying real Wompi first.
      const isDev =
        this.env === 'sandbox' || this.env === 'test' || this.env === 'stagtest';
      if (isDev) {
        const msg =
          error instanceof Error ? error.message : String(error ?? 'unknown');
        this.logger.warn(
          `Wompi acceptance-token failed, falling back to mock token: ${msg}`,
        );
        return ok({
          acceptance_token: MOCK_ACCEPTANCE_TOKEN,
          presigned_acceptance: MOCK_PERMALINK,
        });
      }
      return this.handleError(error);
    }
  }

  private handleError(error: unknown): Result<never, WompiError> {
    if (error && typeof error === 'object' && 'isAxiosError' in error) {
      const axiosError = error as { response?: { status?: number; data?: unknown }; message?: string };
      return err({
        kind: 'axios_error',
        message: axiosError.message || 'Request failed',
        status: axiosError.response?.status,
      });
    }
    return err({
      kind: 'unknown_error',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}
