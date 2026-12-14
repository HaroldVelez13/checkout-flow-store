import { Test, TestingModule } from '@nestjs/testing';
import { SeedService } from '../seed.service.js';
import { ProductRepository, PRODUCT_REPOSITORY } from '../../../../domain/ports.js';
import { Logger } from '@nestjs/common';
import { err, ok } from 'neverthrow';
import { vi, type Mocked } from 'vitest';

const mockProductRepository = () => ({
  count: vi.fn(),
  save: vi.fn(),
});

describe('SeedService', () => {
  let service: SeedService;
  let mockRepo: Mocked<ProductRepository>;
  let loggerErrorSpy: ReturnType<typeof vi.spyOn>;
  let loggerLogSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(async () => {
    mockRepo = mockProductRepository() as unknown as Mocked<ProductRepository>;
    loggerErrorSpy = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => {});
    loggerLogSpy = vi.spyOn(Logger.prototype, 'log').mockImplementation(() => {});

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SeedService,
        { provide: PRODUCT_REPOSITORY, useValue: mockRepo },
      ],
    }).compile();

    service = module.get(SeedService);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('onModuleInit', () => {
    it('should skip seeding when products already exist', async () => {
      mockRepo.count.mockResolvedValue(ok(3));

      await service.onModuleInit();

      expect(mockRepo.count).toHaveBeenCalledTimes(1);
      expect(mockRepo.save).not.toHaveBeenCalled();
      expect(loggerLogSpy).toHaveBeenCalledWith('Seed skipped, products exist');
    });

    it('should seed products when database is empty', async () => {
      mockRepo.count.mockResolvedValue(ok(0));
      mockRepo.save.mockResolvedValue(ok(undefined));

      await service.onModuleInit();

      expect(mockRepo.count).toHaveBeenCalledTimes(1);
      expect(mockRepo.save).toHaveBeenCalledTimes(32);
      expect(loggerLogSpy).toHaveBeenCalledWith('Seeded 32 products');
    });

    it('should log error when count fails', async () => {
      mockRepo.count.mockResolvedValue(
        err(new Error('db connection error')),
      );

      await service.onModuleInit();

      expect(mockRepo.count).toHaveBeenCalledTimes(1);
      expect(mockRepo.save).not.toHaveBeenCalled();
      expect(loggerErrorSpy).toHaveBeenCalledWith(
        'Failed to count products: db connection error',
      );
    });

    it('should continue seeding when one product save fails', async () => {
      mockRepo.count.mockResolvedValue(ok(0));
      mockRepo.save
        .mockResolvedValueOnce(err(new Error('save failed')))
        .mockResolvedValue(ok(undefined));

      await service.onModuleInit();

      expect(mockRepo.save).toHaveBeenCalledTimes(32);
      expect(loggerErrorSpy).toHaveBeenCalledWith(
        expect.stringContaining('Failed to save product'),
      );
      expect(loggerLogSpy).toHaveBeenCalledWith('Seeded 31 products');
    });
  });

  it('PRODUCT_REPOSITORY should be exported', () => {
    expect(PRODUCT_REPOSITORY).toBeDefined();
    expect(typeof PRODUCT_REPOSITORY).toBe('symbol');
  });
});
