import { queryClient } from '@/shared/lib/queryClient.js';

describe('queryClient', () => {
  it('should be defined', () => {
    expect(queryClient).toBeDefined();
  });

  it('should have default options configured', () => {
    expect(queryClient).toHaveProperty('getQueryDefaults');
    expect(queryClient).toHaveProperty('getQueryData');
    expect(queryClient).toHaveProperty('invalidateQueries');
  });
});
