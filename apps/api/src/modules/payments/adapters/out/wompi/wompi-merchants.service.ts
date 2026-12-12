import { Injectable } from '@nestjs/common';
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

@Injectable()
export class WompiMerchantsService {
  private readonly baseUrl: string;

  constructor(
    private readonly configService: ConfigService,
    private readonly httpService: HttpService,
  ) {
    const env = this.configService.get('WOMPI_ENV', 'sandbox');
    const configured = this.configService.get('WOMPI_BASE_URL');
    let baseUrl = configured;
    if (!baseUrl) {
      baseUrl =
        env === 'sandbox' || env === 'test' || env === 'stagtest'
          ? 'https://api-sandbox.co.uat.wompi.dev/v1'
          : 'https://api.co.uat.wompi.dev/v1';
    }
    this.baseUrl = baseUrl.replace(/\/v1\/?$/, '');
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
