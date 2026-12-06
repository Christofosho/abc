import { ProgressAdapter } from './progress-adapter.js';

export const STORAGE_KEY = 'abc-flashcards.progress.v1';

/**
 * Persists progress in the browser's localStorage.
 */
export class LocalStorageAdapter extends ProgressAdapter {
  /**
   * @param {object} [options]
   * @param {Storage} [options.storage] injectable for tests or privacy modes
   * @param {string} [options.key]
   */
  constructor({ storage = globalThis.localStorage, key = STORAGE_KEY } = {}) {
    super();
    this.storage = storage;
    this.key = key;
  }

  /**
   * @returns {Promise<import('./progress-adapter.js').Progress>}
   */
  async load() {
    try {
      const raw = this.storage.getItem(this.key);
      if (!raw) return { currentIndex: 0 };

      const parsed = JSON.parse(raw);
      const currentIndex = Number.isInteger(parsed?.currentIndex)
        ? parsed.currentIndex
        : 0;

      return { currentIndex };
    } catch {
      return { currentIndex: 0 };
    }
  }

  /**
   * @param {import('./progress-adapter.js').Progress} progress
   * @returns {Promise<void>}
   */
  async save(progress) {
    const currentIndex = Number.isInteger(progress?.currentIndex)
      ? progress.currentIndex
      : 0;

    this.storage.setItem(this.key, JSON.stringify({ currentIndex }));
  }

  /**
   * @returns {Promise<void>}
   */
  async clear() {
    this.storage.removeItem(this.key);
  }
}
