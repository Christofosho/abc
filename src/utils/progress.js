/**
 * Keep a numeric position inside the bounds of a collection.
 *
 * Invalid or negative values fall back to the first item. Values past the end
 * wrap around so stale saved progress can never point at a missing item.
 *
 * @param {unknown} value
 * @param {number} length
 * @returns {number}
 */
export function normalizeIndex(value, length) {
  if (!Number.isInteger(length) || length <= 0) return 0;
  if (!Number.isInteger(value) || value < 0) return 0;
  return value % length;
}
