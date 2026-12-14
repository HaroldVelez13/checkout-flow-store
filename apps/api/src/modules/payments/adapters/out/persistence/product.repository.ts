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

  async findAll(params?: {
    page?: number;
    limit?: number;
    cat?: string;
    search?: string;
  }): Promise<Result<{ data: Product[]; meta: { total: number; page: number; limit: number; pages: number; hasNext: boolean; hasPrev: boolean } }, Error>> {
    try {
      const page = Math.max(params?.page ?? 1, 1);
      const limit = Math.min(Math.max(params?.limit ?? 12, 1), 100);
      const skip = (page - 1) * limit;

      const queryBuilder = this.repository.createQueryBuilder('product');

      if (params?.cat) {
        queryBuilder.andWhere('LOWER(product.category) = LOWER(:cat)', {
          cat: params.cat,
        });
      }

      if (params?.search) {
        queryBuilder.andWhere(
          '(LOWER(product.name) LIKE LOWER(:search) OR LOWER(product.description) LIKE LOWER(:search))',
          { search: `%${params.search}%` },
        );
      }

      const [orms, total] = await queryBuilder
        .skip(skip)
        .take(limit)
        .getManyAndCount();

      const products: Product[] = [];
      for (const orm of orms) {
        const result = ProductMapper.toDomain(orm);
        if (result.isErr()) {
          return err(result.error);
        }
        products.push(result.value);
      }

      const pages = Math.ceil(total / limit);
      return ok({
        data: products,
        meta: {
          total,
          page,
          limit,
          pages,
          hasNext: page < pages,
          hasPrev: page > 1,
        },
      });
    } catch (error) {
      if (error instanceof QueryFailedError) {
        return err(
          new PersistenceError(
            'query_failed',
            `Failed to find all products: ${error.message}`,
          ),
        );
      }
      return err(
        new PersistenceError('unknown', `Failed to find all products: ${error}`),
      );
    }
  }

  async count(): Promise<Result<number, Error>> {
    try {
      const count = await this.repository.count();
      return ok(count);
    } catch (error) {
      if (error instanceof QueryFailedError) {
        return err(
          new PersistenceError(
            'query_failed',
            `Failed to count products: ${error.message}`,
          ),
        );
      }
      return err(
        new PersistenceError('unknown', `Failed to count products: ${error}`),
      );
    }
  }

  async decrementStock(productId: string, quantity: number): Promise<Result<void, Error>> {
    try {
      const productResult = await this.findById(productId);
      if (productResult.isErr()) return err(productResult.error);
      const product = productResult.value;
      if (!product) {
        return err(new PersistenceError('not_found', 'Product not found'));
      }
      const decrementResult = product.decrementStock(quantity);
      if (decrementResult.isErr()) return err(decrementResult.error);
      return this.save(product);
    } catch (error) {
      if (error instanceof QueryFailedError) {
        return err(
          new PersistenceError(
            'query_failed',
            `Failed to decrement stock: ${error.message}`,
          ),
        );
      }
      return err(
        new PersistenceError('unknown', `Failed to decrement stock: ${error}`),
      );
    }
  }

  async incrementStock(productId: string, quantity: number): Promise<Result<void, Error>> {
    try {
      const productResult = await this.findById(productId);
      if (productResult.isErr()) return err(productResult.error);
      const product = productResult.value;
      if (!product) {
        return err(new PersistenceError('not_found', 'Product not found'));
      }

      // Atomic optimistic-locked increment, mirroring reserveStock raw SQL
      // (create-transaction.use-case.ts:183) so concurrent releases cannot
      // overshoot or lose updates. Also decrements reserved_stock back to 0.
      const updateResult = await this.repository.query(
        'UPDATE products SET stock = stock + $1, "reservedStock" = GREATEST("reservedStock" - $1, 0), version = version + 1 WHERE id = $2 AND version = $3 RETURNING *',
        [quantity, productId, product.version],
      );
      const affectedRows = (updateResult as any)?.length ?? (updateResult as any)?.rowCount ?? 0;
      if (affectedRows === 0) {
        return err(
          new PersistenceError(
            'concurrent_modification',
            'Concurrent modification detected on stock increment',
          ),
        );
      }
      return ok(undefined);
    } catch (error) {
      if (error instanceof QueryFailedError) {
        return err(
          new PersistenceError(
            'query_failed',
            `Failed to increment stock: ${error.message}`,
          ),
        );
      }
      return err(
        new PersistenceError('unknown', `Failed to increment stock: ${error}`),
      );
    }
  }

  async confirmStock(productId: string, quantity: number): Promise<Result<void, Error>> {
    try {
      const productResult = await this.findById(productId);
      if (productResult.isErr()) return err(productResult.error);
      const product = productResult.value;
      if (!product) {
        return err(new PersistenceError('not_found', 'Product not found'));
      }

      // Stock was already decremented at PENDING creation (reserveStock).
      // On APPROVED we confirm by zeroing reserved_stock without touching
      // stock again — avoiding a double decrement. Stock stays at 8 (13 - 5).
      const updateResult = await this.repository.query(
        'UPDATE products SET "reservedStock" = GREATEST("reservedStock" - $1, 0), version = version + 1 WHERE id = $2 AND version = $3 RETURNING *',
        [quantity, productId, product.version],
      );
      const affectedRows = (updateResult as any)?.length ?? (updateResult as any)?.rowCount ?? 0;
      if (affectedRows === 0) {
        return err(
          new PersistenceError(
            'concurrent_modification',
            'Concurrent modification detected on stock confirm',
          ),
        );
      }
      return ok(undefined);
    } catch (error) {
      if (error instanceof QueryFailedError) {
        return err(
          new PersistenceError(
            'query_failed',
            `Failed to confirm stock: ${error.message}`,
          ),
        );
      }
      return err(
        new PersistenceError('unknown', `Failed to confirm stock: ${error}`),
      );
    }
  }

  async atomicReserveStock(productId: string, quantity: number, version: number): Promise<Result<void, Error>> {
    try {
      const updateResult = await this.repository.query(
        'UPDATE products SET stock = stock - $1, "reservedStock" = "reservedStock" + $1, version = version + 1 WHERE id = $2 AND stock >= $3 AND version = $4 RETURNING *',
        [quantity, productId, quantity, version],
      );
      const affectedRows = (updateResult as any)?.length ?? (updateResult as any)?.rowCount ?? 0;
      if (affectedRows === 0) {
        return err(
          new PersistenceError(
            'insufficient_stock',
            'Insufficient stock available or concurrent modification detected',
          ),
        );
      }
      return ok(undefined);
    } catch (error) {
      if (error instanceof QueryFailedError) {
        return err(
          new PersistenceError(
            'query_failed',
            `Failed to reserve stock: ${error.message}`,
          ),
        );
      }
      return err(
        new PersistenceError('unknown', `Failed to reserve stock: ${error}`),
      );
    }
  }
}

export { PRODUCT_REPOSITORY };
