import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, QueryFailedError } from 'typeorm';
import { err, ok, Result } from 'neverthrow';
import {
  CustomerRepository,
  CUSTOMER_REPOSITORY,
} from '../../../domain/ports.js';
import { Customer } from '../../../domain/customer.js';
import { CustomerOrm } from './customer.orm-entity.js';
import { CustomerMapper } from './customer.mapper.js';

class PersistenceError extends Error {
  constructor(public readonly kind: string, message: string) {
    super(message);
    this.name = 'PersistenceError';
  }
}

@Injectable()
export class TypeOrmCustomerRepository implements CustomerRepository {
  constructor(
    @InjectRepository(CustomerOrm)
    private readonly repository: Repository<CustomerOrm>,
  ) {}

  async save(customer: Customer): Promise<Result<void, Error>> {
    try {
      const orm = CustomerMapper.toOrm(customer);
      await this.repository.save(orm);
      return ok(undefined);
    } catch (error) {
      if (error instanceof QueryFailedError) {
        return err(
          new PersistenceError(
            'query_failed',
            `Failed to save customer: ${error.message}`,
          ),
        );
      }
      return err(
        new PersistenceError('unknown', `Failed to save customer: ${error}`),
      );
    }
  }

  async findById(id: string): Promise<Result<Customer | null, Error>> {
    try {
      const orm = await this.repository.findOne({ where: { id } });
      if (!orm) {
        return ok(null);
      }
      return CustomerMapper.toDomain(orm);
    } catch (error) {
      if (error instanceof QueryFailedError) {
        return err(
          new PersistenceError(
            'query_failed',
            `Failed to find customer by id: ${error.message}`,
          ),
        );
      }
      return err(
        new PersistenceError('unknown', `Failed to find customer by id: ${error}`),
      );
    }
  }

  async findByEmail(email: string): Promise<Result<Customer | null, Error>> {
    try {
      const orm = await this.repository.findOne({ where: { email } });
      if (!orm) {
        return ok(null);
      }
      return CustomerMapper.toDomain(orm);
    } catch (error) {
      if (error instanceof QueryFailedError) {
        return err(
          new PersistenceError(
            'query_failed',
            `Failed to find customer by email: ${error.message}`,
          ),
        );
      }
      return err(
        new PersistenceError('unknown', `Failed to find customer by email: ${error}`),
      );
    }
  }
}

export { CUSTOMER_REPOSITORY };
