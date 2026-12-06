import { describe, expect, it } from 'vitest';
import { normalizeIndex } from '../src/utils/progress.js';

describe('normalizeIndex', () => {
  it('keeps a valid index', () => {
    expect(normalizeIndex(3, 26)).toBe(3);
  });

  it('wraps indexes past the end', () => {
    expect(normalizeIndex(26, 26)).toBe(0);
    expect(normalizeIndex(28, 26)).toBe(2);
  });

  it('falls back to zero for negatives', () => {
    expect(normalizeIndex(-1, 26)).toBe(0);
  });

  it('falls back to zero for non-integers', () => {
    expect(normalizeIndex(1.5, 26)).toBe(0);
    expect(normalizeIndex('3', 26)).toBe(0);
    expect(normalizeIndex(Number.NaN, 26)).toBe(0);
    expect(normalizeIndex(null, 26)).toBe(0);
  });

  it('handles an empty collection', () => {
    expect(normalizeIndex(2, 0)).toBe(0);
  });
});
