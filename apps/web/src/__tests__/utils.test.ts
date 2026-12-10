import { cn } from '@/shared/lib/utils.js';

describe('cn utility', () => {
  it('should merge classes', () => {
    expect(cn('a', 'b')).toBe('a b');
  });

  it('should handle conditional classes', () => {
    expect(cn('a', true && 'b', false && 'c')).toBe('a b');
  });

  it('should handle null and undefined', () => {
    expect(cn('a', null, undefined, 'b')).toBe('a b');
  });

  it('should merge tailwind classes with twMerge', () => {
    expect(cn('px-4', 'px-6')).toBe('px-6');
  });
});
