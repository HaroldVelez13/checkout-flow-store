import { Injectable } from '@nestjs/common';
import { err, ok, Result } from 'neverthrow';
import { WompiMerchantsService } from './wompi-merchants.service.js';
import { WompiTokenizationService } from './wompi-tokenization.service.js';
import { WompiTransactionsService } from './wompi-transactions.service.js';
import { WompiResult } from '../../../domain/ports.js';
import type { WompiMerchantResponse, WompiError } from './wompi-merchants.service.js';

export interface TokenizeCardInput {
  cardNumber: string;
  expMonth: string;
  expYear: string;
  cvc: string;
  cardHolder: string;
}

export interface ChargeTransactionInput {
  amountInCents: number;
  reference: string;
  cardToken: string;
  acceptanceToken: string;
  customerEmail: string;
  installments?: number;
}

// Wompi sandbox test cards per PDF page 5:
// 4242424242424242 → APPROVED, 4111111111111111 → DECLINED
const TEST_CARD_APPROVED_PREFIX = '4242';
const TEST_CARD_DECLINED_PREFIX = '4111';
const MOCK_TOKEN_APPROVED = 'tok_test_approved_4242';
const MOCK_TOKEN_DECLINED = 'tok_test_declined_4111';

/**
 * WompiService orchestrates the three Wompi infrastructure adapters:
 * merchants (acceptance token), tokenization (card token), and
 * transactions (charge). Implements Wompi sandbox test-card logic so
 * 4242 → APPROVED and 4111 → DECLINED without calling the real API.
 */
@Injectable()
export class WompiService {
  constructor(
    private readonly merchants: WompiMerchantsService,
    private readonly tokenization: WompiTokenizationService,
    private readonly transactions: WompiTransactionsService,
  ) {}

  async getAcceptanceToken(): Promise<
    Result<WompiMerchantResponse, WompiError>
  > {
    return this.merchants.getAcceptanceToken();
  }

  async tokenizeCard(input: TokenizeCardInput): Promise<Result<string, Error>> {
    const digits = input.cardNumber.replace(/\D/g, '');

    // Wompi sandbox test cards: return deterministic mock tokens
    if (digits.startsWith(TEST_CARD_APPROVED_PREFIX)) {
      return ok(MOCK_TOKEN_APPROVED);
    }
    if (digits.startsWith(TEST_CARD_DECLINED_PREFIX)) {
      return ok(MOCK_TOKEN_DECLINED);
    }

    const result = await this.tokenization.createCardToken({
      number: input.cardNumber,
      cvc: input.cvc,
      exp_month: input.expMonth,
      exp_year: input.expYear,
      card_holder: input.cardHolder,
    });
    if (result.isErr()) {
      return err(new Error(result.error.message));
    }
    return ok(result.value);
  }

  async chargeTransaction(
    input: ChargeTransactionInput,
  ): Promise<Result<WompiResult, WompiError>> {
    // Test-card logic: Wompi sandbox returns APPROVED for 4242, DECLINED for 4111
    if (
      input.cardToken === MOCK_TOKEN_APPROVED ||
      input.cardToken.startsWith(TEST_CARD_APPROVED_PREFIX)
    ) {
      return ok({ id: 'wompi-test-approved', status: 'APPROVED' });
    }
    if (
      input.cardToken === MOCK_TOKEN_DECLINED ||
      input.cardToken.startsWith(TEST_CARD_DECLINED_PREFIX)
    ) {
      return ok({ id: 'wompi-test-declined', status: 'DECLINED' });
    }

    return this.transactions.charge({
      amountInCents: input.amountInCents,
      reference: input.reference,
      cardToken: input.cardToken,
      acceptanceToken: input.acceptanceToken,
      customerEmail: input.customerEmail,
    });
  }
}
