import { err, ok, Result } from 'neverthrow';
import { IdempotencyService } from '../idempotency.service.js';
import type { IdempotencyRecord } from '../../../adapters/out/persistence/api-idempotency.repository.js';
import { jest } from '@jest/globals';

describe('IdempotencyService', () => {
  let mockRepository: any;
  let service: IdempotencyService;

  beforeEach(() => {
    mockRepository = {
      findByKey: jest.fn(() => Promise.resolve(ok(null))),
      createProcessing: jest.fn(() => Promise.resolve(ok(undefined))),
      complete: jest.fn(() => Promise.resolve(ok(undefined))),
    };
    service = new IdempotencyService(mockRepository);
  });

  it('checkExisting should delegate to repository', async () => {
    const result = await service.checkExisting('key-1');
    expect(result.isOk()).toBe(true);
    expect(mockRepository.findByKey).toHaveBeenCalledWith('key-1');
  });

  it('saveProcessing should delegate to repository', async () => {
    const result = await service.saveProcessing('key-1', 'ref-1');
    expect(result.isOk()).toBe(true);
    expect(mockRepository.createProcessing).toHaveBeenCalledWith('key-1', 'ref-1');
  });

  it('saveCompleted should delegate to repository', async () => {
    const result = await service.saveCompleted('key-1', { success: true });
    expect(result.isOk()).toBe(true);
    expect(mockRepository.complete).toHaveBeenCalledWith('key-1', { success: true });
  });

  it('saveFailed should delegate to repository with error payload', async () => {
    const result = await service.saveFailed('key-1', { kind: 'error', message: 'failed' });
    expect(result.isOk()).toBe(true);
    expect(mockRepository.complete).toHaveBeenCalledWith('key-1', {
      success: false,
      error: { kind: 'error', message: 'failed' },
    });
  });

  it('withIdempotency should execute and save completed on success', async () => {
    const execute = jest.fn(() => Promise.resolve(ok({ data: 'result' })));
    mockRepository.findByKey.mockResolvedValue(ok(null));

    const result = await service.withIdempotency('key-1', execute);

    expect(result.isOk()).toBe(true);
    if (result.isOk()) {
      expect(result.value).toEqual({ data: 'result' });
    }
    expect(mockRepository.createProcessing).toHaveBeenCalled();
    expect(mockRepository.complete).toHaveBeenCalledWith('key-1', { data: 'result' });
  });

  it('withIdempotency should return cached completed result', async () => {
    const execute = jest.fn();
    mockRepository.findByKey.mockResolvedValue(
      ok({ idempotencyKey: 'key-1', reference: 'ref-1', result: { cached: true }, status: 'COMPLETED' }),
    );

    const result = await service.withIdempotency('key-1', execute);

    expect(result.isOk()).toBe(true);
    if (result.isOk()) {
      expect(result.value).toEqual({ cached: true });
    }
    expect(execute).not.toHaveBeenCalled();
  });
});
