import { ProgressAdapter } from './progress-adapter.js';

/**
 * In-memory progress store. Useful for tests and as a safe fallback when
 * persistent storage is unavailable.
 */
export class MemoryAdapter extends ProgressAdapter {
  /**
   * @param {import('./progress-adapter.js').Progress} [initial]
   */
  constructor(initial = { currentIndex: 0 }) {
    super();
    this.progress = { ...initial };
  }

  /**
   * @returns {Promise<import('./progress-adapter.js').Progress>}
   */
  async load() {
    return { ...this.progress };
  }

  /**
   * @param {import('./progress-adapter.js').Progress} progress
   * @returns {Promise<void>}
   */
  async save(progress) {
    this.progress = { ...progress };
  }

  /**
   * @returns {Promise<void>}
   */
  async clear() {
    this.progress = { currentIndex: 0 };
  }
}
