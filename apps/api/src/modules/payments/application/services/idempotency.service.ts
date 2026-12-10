import { Injectable, Inject } from '@nestjs/common';
import { err, ok, Result } from 'neverthrow';
import { API_IDEMPOTENCY_REPOSITORY } from '../../domain/ports.js';
import type { ApiIdempotencyRepository } from '../../adapters/out/persistence/api-idempotency.repository.js';
import type { IdempotencyRecord } from '../../adapters/out/persistence/api-idempotency.repository.js';

@Injectable()
export class IdempotencyService {
  constructor(
    @Inject(API_IDEMPOTENCY_REPOSITORY)
    private readonly idempotencyRepository: ApiIdempotencyRepository,
  ) {}

  async checkExisting(
    key: string,
  ): Promise<Result<IdempotencyRecord | null, Error>> {
    return this.idempotencyRepository.findByKey(key);
  }

  async saveProcessing(
    key: string,
    reference: string,
  ): Promise<Result<void, Error>> {
    return this.idempotencyRepository.createProcessing(key, reference);
  }

  async saveCompleted(
    key: string,
    response: Record<string, unknown>,
  ): Promise<Result<void, Error>> {
    return this.idempotencyRepository.complete(key, response);
  }

  async saveFailed(
    key: string,
    error: { kind: string; message: string },
  ): Promise<Result<void, Error>> {
    return this.idempotencyRepository.complete(key, {
      success: false,
      error,
    });
  }

  /**
   * Execute business logic with full idempotency flow.
   * Handles: check completed → save processing → execute → save completed/failed.
   * Returns the business result, or the cached result if already completed.
   * Never throws; returns neverthrow Result.
   */
  async withIdempotency<T>(
    key: string,
    execute: () => Promise<Result<T, Error>>,
  ): Promise<Result<T, Error>> {
    // Fast path: check if idempotency record exists and is completed
    const existing = await this.checkExisting(key);
    if (existing.isErr()) {
      return err(
        new Error(`query_failed: ${existing.error.message}`),
      );
    }
    const record = existing.value;
    if (record && record.status === 'COMPLETED') {
      return ok(record.result as unknown as T);
    }

    // Insert PROCESSING record before business logic
    const createResult = await this.saveProcessing(key, '');
    if (createResult.isErr()) {
      // Duplicate key - another request is processing or completed
      const retry = await this.checkExisting(key);
      if (retry.isErr() || !retry.value) {
        return err(new Error('duplicate_reference: Duplicate idempotency key'));
      }
      if (retry.value.status === 'COMPLETED') {
        return ok(retry.value.result as unknown as T);
      }
      return err(new Error('conflict: Request already in progress'));
    }

    // Execute business logic
    const result = await execute();
    if (result.isErr()) {
      await this.saveFailed(key, {
        kind: (result.error as { kind?: string })?.kind ?? 'error',
        message: result.error.message,
      });
      return result;
    }

    // Mark as completed with result
    await this.saveCompleted(key, result.value as unknown as Record<string, unknown>);
    return result;
  }
}
