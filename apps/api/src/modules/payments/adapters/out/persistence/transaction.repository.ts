import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, QueryFailedError } from 'typeorm';
import { err, ok, Result } from 'neverthrow';
import {
  TransactionRepository,
  TRANSACTION_REPOSITORY,
} from '../../../domain/ports.js';
import { Transaction } from '../../../domain/transaction.js';
import { TransactionOrm } from './transaction.orm-entity.js';
import { TransactionMapper } from './transaction.mapper.js';

class PersistenceError extends Error {
  constructor(public readonly kind: string, message: string) {
    super(message);
    this.name = 'PersistenceError';
  }
}

@Injectable()
export class TypeOrmTransactionRepository
  implements TransactionRepository
{
  constructor(
    @InjectRepository(TransactionOrm)
    private readonly repository: Repository<TransactionOrm>,
  ) {}

  async save(transaction: Transaction): Promise<Result<void, Error>> {
    try {
      const orm = TransactionMapper.toOrm(transaction);
      await this.repository.save(orm);
      return ok(undefined);
    } catch (error) {
      if (error instanceof QueryFailedError) {
        return err(
          new PersistenceError(
            'query_failed',
            `Failed to save transaction: ${error.message}`,
          ),
        );
      }
      return err(
        new PersistenceError(
          'unknown',
          `Failed to save transaction: ${error}`,
        ),
      );
    }
  }

  async findById(id: string): Promise<Result<Transaction | null, Error>> {
    try {
      const orm = await this.repository.findOne({ where: { id } });
      if (!orm) {
        return ok(null);
      }
      return TransactionMapper.toDomain(orm);
    } catch (error) {
      if (error instanceof QueryFailedError) {
        return err(
          new PersistenceError(
            'query_failed',
            `Failed to find transaction by id: ${error.message}`,
          ),
        );
      }
      return err(
        new PersistenceError(
          'unknown',
          `Failed to find transaction by id: ${error}`,
        ),
      );
    }
  }

  async findByReference(reference: string): Promise<Result<Transaction | null, Error>> {
    try {
      const orm = await this.repository.findOne({ where: { reference } });
      if (!orm) {
        return ok(null);
      }
      return TransactionMapper.toDomain(orm);
    } catch (error) {
      if (error instanceof QueryFailedError) {
        return err(
          new PersistenceError(
            'query_failed',
            `Failed to find transaction by reference: ${error.message}`,
          ),
        );
      }
      return err(
        new PersistenceError(
          'unknown',
          `Failed to find transaction by reference: ${error}`,
        ),
      );
    }
  }
}

export { TRANSACTION_REPOSITORY };
