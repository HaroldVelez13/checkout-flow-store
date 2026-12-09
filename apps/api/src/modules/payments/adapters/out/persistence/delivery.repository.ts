import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, QueryFailedError } from 'typeorm';
import { err, ok, Result } from 'neverthrow';
import {
  DeliveryRepository,
  DELIVERY_REPOSITORY,
} from '../../../domain/ports.js';
import { Delivery } from '../../../domain/delivery.js';
import { DeliveryOrm } from './delivery.orm-entity.js';
import { DeliveryMapper } from './delivery.mapper.js';

class PersistenceError extends Error {
  constructor(public readonly kind: string, message: string) {
    super(message);
    this.name = 'PersistenceError';
  }
}

@Injectable()
export class TypeOrmDeliveryRepository implements DeliveryRepository {
  constructor(
    @InjectRepository(DeliveryOrm)
    private readonly repository: Repository<DeliveryOrm>,
  ) {}

  async save(delivery: Delivery): Promise<Result<void, Error>> {
    try {
      const orm = DeliveryMapper.toOrm(delivery);
      await this.repository.save(orm);
      return ok(undefined);
    } catch (error) {
      if (error instanceof QueryFailedError) {
        return err(
          new PersistenceError(
            'query_failed',
            `Failed to save delivery: ${error.message}`,
          ),
        );
      }
      return err(
        new PersistenceError('unknown', `Failed to save delivery: ${error}`),
      );
    }
  }

  async findById(id: string): Promise<Result<Delivery | null, Error>> {
    try {
      const orm = await this.repository.findOne({ where: { id } });
      if (!orm) {
        return ok(null);
      }
      return DeliveryMapper.toDomain(orm);
    } catch (error) {
      if (error instanceof QueryFailedError) {
        return err(
          new PersistenceError(
            'query_failed',
            `Failed to find delivery by id: ${error.message}`,
          ),
        );
      }
      return err(
        new PersistenceError('unknown', `Failed to find delivery by id: ${error}`),
      );
    }
  }

  async findByTransactionId(
    transactionId: string,
  ): Promise<Result<Delivery | null, Error>> {
    try {
      const orm = await this.repository.findOne({ where: { transactionId } });
      if (!orm) {
        return ok(null);
      }
      return DeliveryMapper.toDomain(orm);
    } catch (error) {
      if (error instanceof QueryFailedError) {
        return err(
          new PersistenceError(
            'query_failed',
            `Failed to find delivery by transaction id: ${error.message}`,
          ),
        );
      }
      return err(
        new PersistenceError(
          'unknown',
          `Failed to find delivery by transaction id: ${error}`,
        ),
      );
    }
  }
}

export { DELIVERY_REPOSITORY };
