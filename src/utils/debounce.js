/**
 * A leading-edge debounce designed for "tap to advance" interactions.
 *
 * The first call runs immediately so the user gets instant feedback. Every
 * call made during the cooldown is swallowed, and each swallowed call restarts
 * the cooldown. That means a burst of accidental taps advances the card only
 * once, and the next tap is accepted after the user has paused for `wait` ms.
 *
 * @template {(...args: any[]) => any} Fn
 * @param {Fn} fn
 * @param {number} [wait] cooldown in milliseconds
 * @param {object} [options]
 * @param {{ setTimeout: typeof setTimeout, clearTimeout: typeof clearTimeout }} [options.timers]
 * @returns {Fn & { cancel: () => void, pending: () => boolean }}
 */
export function debounce(fn, wait = 500, { timers = globalThis } = {}) {
  let timer = null;

  function clear() {
    if (timer !== null) {
      timers.clearTimeout(timer);
      timer = null;
    }
  }

  function debounced(...args) {
    if (timer !== null) {
      clear();
      timer = timers.setTimeout(clear, wait);
      return undefined;
    }

    const result = fn.apply(this, args);
    timer = timers.setTimeout(clear, wait);
    return result;
  }

  debounced.cancel = clear;
  debounced.pending = () => timer !== null;

  return debounced;
}
