import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, QueryFailedError } from 'typeorm';
import { err, ok, Result } from 'neverthrow';
import { ApiIdempotencyOrm } from './api-idempotency.orm-entity.js';

export type IdempotencyRecord = {
  idempotencyKey: string;
  reference: string;
  result: Record<string, unknown>;
  status: 'PROCESSING' | 'COMPLETED' | 'FAILED';
};

class PersistenceError extends Error {
  constructor(public readonly kind: string, message: string) {
    super(message);
    this.name = 'PersistenceError';
  }
}

@Injectable()
export class ApiIdempotencyRepository {
  constructor(
    @InjectRepository(ApiIdempotencyOrm)
    private readonly repository: Repository<ApiIdempotencyOrm>,
  ) {}

  async findByKey(
    idempotencyKey: string,
  ): Promise<Result<IdempotencyRecord | null, Error>> {
    try {
      const orm = await this.repository.findOne({
        where: { idempotencyKey },
      });
      if (!orm) {
        return ok(null);
      }
      return ok({
        idempotencyKey: orm.idempotencyKey,
        reference: orm.reference,
        result: orm.result,
        status: orm.status,
      });
    } catch (error) {
      if (error instanceof QueryFailedError) {
        return err(
          new PersistenceError(
            'query_failed',
            `Failed to find idempotency record: ${error.message}`,
          ),
        );
      }
      return err(
        new PersistenceError(
          'unknown',
          `Failed to find idempotency record: ${error}`,
        ),
      );
    }
  }

  async createProcessing(
    idempotencyKey: string,
    reference: string,
  ): Promise<Result<void, Error>> {
    try {
      const orm = this.repository.create({
        idempotencyKey,
        reference,
        result: {},
        status: 'PROCESSING',
      });
      await this.repository.save(orm);
      return ok(undefined);
    } catch (error) {
      if (error instanceof QueryFailedError) {
        return err(
          new PersistenceError(
            'duplicate_reference',
            `Idempotency key already exists: ${error.message}`,
          ),
        );
      }
      return err(
        new PersistenceError(
          'unknown',
          `Failed to create idempotency record: ${error}`,
        ),
      );
    }
  }

  async complete(
    idempotencyKey: string,
    result: Record<string, unknown>,
  ): Promise<Result<void, Error>> {
    try {
      await this.repository.update(
        { idempotencyKey },
        { result, status: 'COMPLETED' } as any,
      );
      return ok(undefined);
    } catch (error) {
      if (error instanceof QueryFailedError) {
        return err(
          new PersistenceError(
            'query_failed',
            `Failed to complete idempotency record: ${error.message}`,
          ),
        );
      }
      return err(
        new PersistenceError(
          'unknown',
          `Failed to complete idempotency record: ${error}`,
        ),
      );
    }
  }
}
