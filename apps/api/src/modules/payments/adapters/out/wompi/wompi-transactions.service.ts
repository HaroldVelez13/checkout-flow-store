import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { AxiosResponse } from 'axios';
import { lastValueFrom } from 'rxjs';
import { createHash } from 'crypto';
import { err, ok, Result } from 'neverthrow';
import { WompiGateway, WompiResult, WompiError } from '../../../domain/ports.js';

export interface CreateTransactionPayload {
  amountInCents: number;
  reference: string;
  cardToken: string;
  acceptanceToken: string;
  customerEmail: string;
}

@Injectable()
export class WompiTransactionsService implements WompiGateway {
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

  async charge(cmd: {
    amountInCents: number;
    reference: string;
    cardToken: string;
    acceptanceToken: string;
    customerEmail: string;
  }): Promise<Result<WompiResult, WompiError>> {
    const integritySecret = this.configService.get('WOMPI_INTEGRITY_SECRET');
    if (!integritySecret) {
      return err({
        kind: 'missing_config',
        message: 'WOMPI_INTEGRITY_SECRET is not configured',
      });
    }

    const signature = this.createSignature(
      cmd.reference,
      cmd.amountInCents,
      integritySecret,
    );

    try {
      const response: AxiosResponse = await lastValueFrom(
        this.httpService.post(`${this.baseUrl}/v1/transactions`, {
          amount_in_cents: cmd.amountInCents,
          currency: 'COP',
          customer_email: cmd.customerEmail,
          reference: cmd.reference,
          payment_method: {
            type: 'CARD',
            token: cmd.cardToken,
            installments: 1,
          },
          acceptance_token: cmd.acceptanceToken,
          signature,
        }),
      );
      const data = response.data;
      return ok({
        id: data.id,
        status: data.status,
      });
    } catch (error: unknown) {
      return this.handleError(error);
    }
  }

  private createSignature(
    reference: string,
    amountInCents: number,
    integritySecret: string,
  ): string {
    const concatenated = `${reference}${amountInCents}COP${integritySecret}`;
    return createHash('sha256').update(concatenated).digest('hex');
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
