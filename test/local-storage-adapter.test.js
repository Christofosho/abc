import { describe, expect, it } from 'vitest';
import {
  LocalStorageAdapter,
  STORAGE_KEY,
} from '../src/adapters/local-storage-adapter.js';

class FakeStorage {
  constructor() {
    this.items = new Map();
  }

  getItem(key) {
    return this.items.has(key) ? this.items.get(key) : null;
  }

  setItem(key, value) {
    this.items.set(key, String(value));
  }

  removeItem(key) {
    this.items.delete(key);
  }
}

function makeAdapter(options = {}) {
  const storage = options.storage ?? new FakeStorage();
  return { adapter: new LocalStorageAdapter({ storage, ...options }), storage };
}

describe('LocalStorageAdapter', () => {
  it('starts at zero when nothing has been saved', async () => {
    const { adapter } = makeAdapter();

    await expect(adapter.load()).resolves.toEqual({ currentIndex: 0 });
  });

  it('round-trips progress through storage', async () => {
    const { adapter, storage } = makeAdapter();

    await adapter.save({ currentIndex: 7 });

    expect(JSON.parse(storage.getItem(STORAGE_KEY))).toEqual({
      currentIndex: 7,
    });
    await expect(adapter.load()).resolves.toEqual({ currentIndex: 7 });
  });

  it('clears saved progress', async () => {
    const { adapter, storage } = makeAdapter();

    await adapter.save({ currentIndex: 4 });
    await adapter.clear();

    expect(storage.getItem(STORAGE_KEY)).toBeNull();
    await expect(adapter.load()).resolves.toEqual({ currentIndex: 0 });
  });

  it('recovers from malformed data', async () => {
    const { adapter, storage } = makeAdapter();
    storage.setItem(STORAGE_KEY, 'not json');

    await expect(adapter.load()).resolves.toEqual({ currentIndex: 0 });
  });

  it('recovers from a non-integer saved index', async () => {
    const { adapter, storage } = makeAdapter();
    storage.setItem(STORAGE_KEY, JSON.stringify({ currentIndex: 'five' }));

    await expect(adapter.load()).resolves.toEqual({ currentIndex: 0 });
  });

  it('supports a custom storage key', async () => {
    const storage = new FakeStorage();
    const adapter = new LocalStorageAdapter({ storage, key: 'custom-key' });

    await adapter.save({ currentIndex: 3 });

    expect(storage.getItem('custom-key')).toBe('{"currentIndex":3}');
    expect(storage.getItem(STORAGE_KEY)).toBeNull();
  });
});
