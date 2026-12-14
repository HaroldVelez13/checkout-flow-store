import { Test, TestingModule } from '@nestjs/testing';
import { ProductsController } from '../products.controller.js';
import { ProductRepository, PRODUCT_REPOSITORY } from '../../../domain/ports.js';
import { err, ok } from 'neverthrow';
import { vi, type Mocked } from 'vitest';

describe('ProductsController', () => {
  let controller: ProductsController;
  let mockProductRepository: Mocked<ProductRepository>;

  beforeEach(async () => {
    mockProductRepository = {
      findById: vi.fn(),
      save: vi.fn(),
      findAll: vi.fn().mockResolvedValue(
        ok({ data: [], meta: { total: 0, page: 1, limit: 12, pages: 0, hasNext: false, hasPrev: false } }),
      ),
    } as unknown as Mocked<ProductRepository>;

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProductsController],
      providers: [
        { provide: PRODUCT_REPOSITORY, useValue: mockProductRepository },
      ],
    }).compile();

    controller = module.get(ProductsController);
  });

  describe('listProducts', () => {
    it('should return empty array', async () => {
      const result = await controller.listProducts({} as any);

      expect(result.success).toBe(true);
      expect(result.data.products).toEqual([]);
    });
  });

  describe('getProduct', () => {
    it('should return product when found', async () => {
      const productResult = {
        id: 'prod-123',
        name: 'Test Product',
        price: { amount: '10000', currency: 'USD' },
        stock: { value: 50 },
        version: 1,
      };
      mockProductRepository.findById.mockResolvedValue(ok(productResult as any));

      const result = await controller.getProduct('prod-123');

      expect(result.success).toBe(true);
      expect(result.data.id).toBe('prod-123');
      expect(result.data.name).toBe('Test Product');
      expect(result.data.price).toBe('10000');
      expect(result.data.stock).toBe(50);
    });

    it('should throw NotFoundException when product not found', async () => {
      mockProductRepository.findById.mockResolvedValue(ok(null));

      await expect(controller.getProduct('nonexistent')).rejects.toThrow();
    });

    it('should throw NotFoundException when repository fails', async () => {
      mockProductRepository.findById.mockResolvedValue(
        err(new Error('db error')),
      );

      await expect(controller.getProduct('prod-123')).rejects.toThrow();
    });
  });
});
