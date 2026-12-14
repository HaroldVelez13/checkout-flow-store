import { TypeOrmProductRepository } from '../product.repository.js';
import { ProductRepository, PRODUCT_REPOSITORY } from '../../../../domain/ports.js';
import { Product } from '../../../../domain/product.js';
import { Repository, QueryFailedError } from 'typeorm';
import { vi } from 'vitest';

const mockRepository = () => ({
  save: vi.fn(),
  findOne: vi.fn(),
  find: vi.fn(),
  createQueryBuilder: vi.fn(),
});

describe('TypeOrmProductRepository', () => {
  let repository: TypeOrmProductRepository;
  let mockRepo: { save: ReturnType<typeof vi.fn>; findOne: ReturnType<typeof vi.fn>; find: ReturnType<typeof vi.fn>; createQueryBuilder: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    mockRepo = mockRepository();
    repository = new TypeOrmProductRepository(mockRepo as unknown as Repository<any>);
  });

  describe('save', () => {
    it('should save a product successfully', async () => {
      const productResult = Product.create({
        id: 'prod-123',
        name: 'Test Product',
        description: 'A test product',
        category: 'test',
        price: { amount: '10000', currency: 'USD' } as any,
        stock: { value: 50 } as any,
        imageUrl: 'https://example.com/image.jpg',
        version: 1,
      });
      expect(productResult.isOk()).toBe(true);
      if (!productResult.isOk()) throw new Error('Setup failed');

      mockRepo.save.mockResolvedValue({});

      const result = await repository.save(productResult.value);
      expect(result.isOk()).toBe(true);
      expect(mockRepo.save).toHaveBeenCalledTimes(1);
    });

    it('should return QueryFailedError when save fails', async () => {
      const productResult = Product.create({
        id: 'prod-123',
        name: 'Test Product',
        description: 'A test product',
        category: 'test',
        price: { amount: '10000', currency: 'USD' } as any,
        stock: { value: 50 } as any,
        imageUrl: 'https://example.com/image.jpg',
        version: 1,
      });
      expect(productResult.isOk()).toBe(true);
      if (!productResult.isOk()) throw new Error('Setup failed');

      const queryError = new QueryFailedError('query', [], new Error('db error'));
      mockRepo.save.mockRejectedValue(queryError);

      const result = await repository.save(productResult.value);
      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect((result.error as unknown as { kind: string }).kind).toBe('query_failed');
      }
    });

    it('should return unknown error for non-query failures', async () => {
      const productResult = Product.create({
        id: 'prod-123',
        name: 'Test Product',
        description: 'A test product',
        category: 'test',
        price: { amount: '10000', currency: 'USD' } as any,
        stock: { value: 50 } as any,
        imageUrl: 'https://example.com/image.jpg',
        version: 1,
      });
      expect(productResult.isOk()).toBe(true);
      if (!productResult.isOk()) throw new Error('Setup failed');

      mockRepo.save.mockRejectedValue(new Error('db connection error'));

      const result = await repository.save(productResult.value);
      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect((result.error as unknown as { kind: string }).kind).toBe('unknown');
      }
    });
  });

  describe('findById', () => {
    it('should return product when found', async () => {
      const orm = {
        id: 'prod-123',
        name: 'Test Product',
        price: '10000',
        stock: 50,
        reservedStock: 0,
        version: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
      };
      mockRepo.findOne.mockResolvedValue(orm);

      const result = await repository.findById('prod-123');
      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value).not.toBeNull();
        expect(result.value!.id).toBe('prod-123');
      }
    });

    it('should return null when product not found', async () => {
      mockRepo.findOne.mockResolvedValue(null);

      const result = await repository.findById('nonexistent');
      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value).toBeNull();
      }
    });

    it('should return QueryFailedError when findById fails', async () => {
      const queryError = new QueryFailedError('query', [], new Error('db error'));
      mockRepo.findOne.mockRejectedValue(queryError);

      const result = await repository.findById('prod-123');
      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect((result.error as unknown as { kind: string }).kind).toBe('query_failed');
      }
    });
  });

  describe('findAll', () => {
    it('should return all products', async () => {
      const orms = [
        {
          id: 'prod-1',
          name: 'Product A',
          price: '10000',
          stock: 10,
          reservedStock: 0,
          version: 1,
          createdAt: new Date(),
          updatedAt: new Date(),
          deletedAt: null,
        },
        {
          id: 'prod-2',
          name: 'Product B',
          price: '20000',
          stock: 20,
          reservedStock: 0,
          version: 1,
          createdAt: new Date(),
          updatedAt: new Date(),
          deletedAt: null,
        },
      ];
      const qb = {
        andWhere: vi.fn().mockReturnThis(),
        skip: vi.fn().mockReturnThis(),
        take: vi.fn().mockReturnThis(),
        getManyAndCount: vi.fn().mockResolvedValue([orms, 2]),
      };
      mockRepo.createQueryBuilder.mockReturnValue(qb as any);

      const result = await repository.findAll();
      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.data).toHaveLength(2);
      }
    });

    it('should return empty array when no products', async () => {
      const qb = {
        andWhere: vi.fn().mockReturnThis(),
        skip: vi.fn().mockReturnThis(),
        take: vi.fn().mockReturnThis(),
        getManyAndCount: vi.fn().mockResolvedValue([[], 0]),
      };
      mockRepo.createQueryBuilder.mockReturnValue(qb as any);

      const result = await repository.findAll();
      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.data).toEqual([]);
      }
    });

    it('should return QueryFailedError when findAll fails', async () => {
      const queryError = new QueryFailedError('query', [], new Error('db error'));
      const qb = {
        andWhere: vi.fn().mockReturnThis(),
        skip: vi.fn().mockReturnThis(),
        take: vi.fn().mockReturnThis(),
        getManyAndCount: vi.fn().mockRejectedValue(queryError),
      };
      mockRepo.createQueryBuilder.mockReturnValue(qb as any);

      const result = await repository.findAll();
      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect((result.error as unknown as { kind: string }).kind).toBe('query_failed');
      }
    });
  });

  it('PRODUCT_REPOSITORY should be exported', () => {
    expect(PRODUCT_REPOSITORY).toBeDefined();
    expect(typeof PRODUCT_REPOSITORY).toBe('symbol');
  });
});
