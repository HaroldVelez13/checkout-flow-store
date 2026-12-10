import { Test, TestingModule } from '@nestjs/testing';
import { SeedService } from '../seed.service.js';
import { ProductRepository, PRODUCT_REPOSITORY } from '../../../../domain/ports.js';
import { Logger } from '@nestjs/common';
import { err, ok } from 'neverthrow';
import { jest } from '@jest/globals';

const mockProductRepository = () => ({
  findAll: jest.fn(),
  save: jest.fn(),
});

describe('SeedService', () => {
  let service: SeedService;
  let mockRepo: jest.Mocked<ProductRepository>;
  let loggerErrorSpy: jest.SpyInstance;
  let loggerLogSpy: jest.SpyInstance;

  beforeEach(async () => {
    mockRepo = mockProductRepository() as jest.Mocked<ProductRepository>;
    loggerErrorSpy = jest.spyOn(Logger.prototype, 'error').mockImplementation();
    loggerLogSpy = jest.spyOn(Logger.prototype, 'log').mockImplementation();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SeedService,
        { provide: PRODUCT_REPOSITORY, useValue: mockRepo },
      ],
    }).compile();

    service = module.get(SeedService);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('onModuleInit', () => {
    it('should skip seeding when products already exist', async () => {
      mockRepo.findAll.mockResolvedValue(ok([{ id: 'prod-1' } as any]));

      await service.onModuleInit();

      expect(mockRepo.findAll).toHaveBeenCalledTimes(1);
      expect(mockRepo.save).not.toHaveBeenCalled();
      expect(loggerLogSpy).toHaveBeenCalledWith(
        'Products already seeded, skipping.',
      );
    });

    it('should seed products when database is empty', async () => {
      mockRepo.findAll.mockResolvedValue(ok([]));
      mockRepo.save.mockResolvedValue(ok(undefined));

      await service.onModuleInit();

      expect(mockRepo.findAll).toHaveBeenCalledTimes(1);
      expect(mockRepo.save).toHaveBeenCalledTimes(3);
      expect(loggerLogSpy).toHaveBeenCalledWith('Seeded product: Product A');
      expect(loggerLogSpy).toHaveBeenCalledWith('Seeded product: Product B');
      expect(loggerLogSpy).toHaveBeenCalledWith('Seeded product: Product C');
    });

    it('should log error when findAll fails', async () => {
      mockRepo.findAll.mockResolvedValue(
        err(new Error('db connection error')),
      );

      await service.onModuleInit();

      expect(mockRepo.findAll).toHaveBeenCalledTimes(1);
      expect(mockRepo.save).not.toHaveBeenCalled();
      expect(loggerErrorSpy).toHaveBeenCalledWith(
        'Failed to check existing products: db connection error',
      );
    });

    it('should continue seeding when one product save fails', async () => {
      mockRepo.findAll.mockResolvedValue(ok([]));
      mockRepo.save
        .mockResolvedValueOnce(ok(undefined))
        .mockResolvedValueOnce(err(new Error('save failed')))
        .mockResolvedValueOnce(ok(undefined));

      await service.onModuleInit();

      expect(mockRepo.save).toHaveBeenCalledTimes(3);
      expect(loggerErrorSpy).toHaveBeenCalledWith(
        expect.stringContaining('Failed to save product'),
      );
      expect(loggerLogSpy).toHaveBeenCalledWith('Seeded product: Product A');
      expect(loggerLogSpy).toHaveBeenCalledWith('Seeded product: Product C');
    });
  });

  it('PRODUCT_REPOSITORY should be exported', () => {
    expect(PRODUCT_REPOSITORY).toBeDefined();
    expect(typeof PRODUCT_REPOSITORY).toBe('symbol');
  });
});
