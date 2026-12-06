/**
 * Contract for persisting learner progress.
 *
 * The first release ships a localStorage adapter, but the app only talks to
 * this interface. Swapping in a backend later means writing a new adapter and
 * passing it to `<abc-app>`; no component changes are required.
 *
 * Implementations should resolve with a plain `{ currentIndex: number }`
 * object and must be safe to call before any progress exists.
 *
 * @typedef {{ currentIndex: number }} Progress
 */
export class ProgressAdapter {
  /**
   * @returns {Promise<Progress>}
   */
  async load() {
    throw new Error('ProgressAdapter.load() must be implemented');
  }

  /**
   * @param {Progress} _progress
   * @returns {Promise<void>}
   */
  async save(_progress) {
    throw new Error('ProgressAdapter.save() must be implemented');
  }

  /**
   * @returns {Promise<void>}
   */
  async clear() {
    throw new Error('ProgressAdapter.clear() must be implemented');
  }
}
