import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, QueryFailedError } from 'typeorm';
import { err, ok, Result } from 'neverthrow';
import { ProductRepository, PRODUCT_REPOSITORY } from '../../../domain/ports.js';
import { Product } from '../../../domain/product.js';
import { ProductOrm } from './product.orm-entity.js';
import { ProductMapper } from './product.mapper.js';

class PersistenceError extends Error {
  constructor(public readonly kind: string, message: string) {
    super(message);
    this.name = 'PersistenceError';
  }
}

@Injectable()
export class TypeOrmProductRepository implements ProductRepository {
  constructor(
    @InjectRepository(ProductOrm)
    private readonly repository: Repository<ProductOrm>,
  ) {}

  async save(product: Product): Promise<Result<void, Error>> {
    try {
      const orm = ProductMapper.toOrm(product);
      await this.repository.save(orm);
      return ok(undefined);
    } catch (error) {
      if (error instanceof QueryFailedError) {
        return err(
          new PersistenceError(
            'query_failed',
            `Failed to save product: ${error.message}`,
          ),
        );
      }
      return err(
        new PersistenceError('unknown', `Failed to save product: ${error}`),
      );
    }
  }

  async findById(id: string): Promise<Result<Product | null, Error>> {
    try {
      const orm = await this.repository.findOne({ where: { id } });
      if (!orm) {
        return ok(null);
      }
      return ProductMapper.toDomain(orm);
    } catch (error) {
      if (error instanceof QueryFailedError) {
        return err(
          new PersistenceError(
            'query_failed',
            `Failed to find product by id: ${error.message}`,
          ),
        );
      }
      return err(
        new PersistenceError('unknown', `Failed to find product by id: ${error}`),
      );
    }
  }
}

export { PRODUCT_REPOSITORY };
