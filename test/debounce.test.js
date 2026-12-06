import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { debounce } from '../src/utils/debounce.js';

describe('debounce', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('runs the first call immediately', () => {
    const fn = vi.fn();
    const debounced = debounce(fn, 500);

    debounced();

    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('swallows taps made during the cooldown', () => {
    const fn = vi.fn();
    const debounced = debounce(fn, 500);

    debounced();
    debounced();
    debounced();
    debounced();

    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('restarts the cooldown on every swallowed tap', () => {
    const fn = vi.fn();
    const debounced = debounce(fn, 500);

    debounced();
    vi.advanceTimersByTime(400);
    debounced();
    vi.advanceTimersByTime(400);
    debounced();

    expect(fn).toHaveBeenCalledTimes(1);
    expect(debounced.pending()).toBe(true);

    vi.advanceTimersByTime(500);
    debounced();

    expect(fn).toHaveBeenCalledTimes(2);
  });

  it('accepts another tap once the cooldown has passed', () => {
    const fn = vi.fn();
    const debounced = debounce(fn, 500);

    debounced();
    vi.advanceTimersByTime(500);
    debounced();

    expect(fn).toHaveBeenCalledTimes(2);
  });

  it('forwards arguments and the calling context', () => {
    const context = { total: 0 };
    const debounced = debounce(function add(amount) {
      this.total += amount;
    }, 100);

    debounced.call(context, 2);
    debounced.call(context, 3);

    expect(context.total).toBe(2);
  });

  it('cancel() unlocks immediately', () => {
    const fn = vi.fn();
    const debounced = debounce(fn, 500);

    debounced();
    debounced.cancel();

    expect(debounced.pending()).toBe(false);

    debounced();

    expect(fn).toHaveBeenCalledTimes(2);
  });
});
