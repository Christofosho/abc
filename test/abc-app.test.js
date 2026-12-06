import { afterEach, describe, expect, it, vi } from 'vitest';
import '../src/components/abc-app.js';
import { MemoryAdapter } from '../src/adapters/memory-adapter.js';

async function mount(adapter) {
  const el = document.createElement('abc-app');
  el.adapter = adapter;
  document.body.append(el);
  await el.ready;
  await el.updateComplete;
  return el;
}

const flashcard = (el) => el.shadowRoot.querySelector('abc-flashcard');
const cardButton = (el) => flashcard(el).shadowRoot.querySelector('.card');

async function settle(el) {
  await el.updateComplete;
  await flashcard(el).updateComplete;
}

async function tap(el) {
  cardButton(el).click();
  await settle(el);
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('<abc-app>', () => {
  it('shows the first letter by default', async () => {
    const el = await mount(new MemoryAdapter());

    expect(flashcard(el).letter).toBe('A');
  });

  it('restores saved progress', async () => {
    const el = await mount(new MemoryAdapter({ currentIndex: 4 }));
    const progress = flashcard(el).shadowRoot.querySelector('.progress');

    expect(flashcard(el).letter).toBe('E');
    expect(progress.textContent).toContain('5 of 26');
  });

  it('advances to the next letter and saves progress', async () => {
    const adapter = new MemoryAdapter();
    const el = await mount(adapter);

    await tap(el);

    expect(flashcard(el).letter).toBe('B');
    await vi.waitFor(() => expect(adapter.progress.currentIndex).toBe(1));
  });

  it('advances only once for a burst of accidental taps', async () => {
    const el = await mount(new MemoryAdapter());
    const button = cardButton(el);

    button.click();
    button.click();
    button.click();
    await settle(el);

    expect(flashcard(el).letter).toBe('B');
  });

  it('wraps from Z back to A', async () => {
    const el = await mount(new MemoryAdapter({ currentIndex: 25 }));
    expect(flashcard(el).letter).toBe('Z');

    await tap(el);

    expect(flashcard(el).letter).toBe('A');
  });

  it('normalizes a stale saved index', async () => {
    const el = await mount(new MemoryAdapter({ currentIndex: 99 }));

    expect(flashcard(el).letter).toBe('V');
  });

  it('resets progress back to A', async () => {
    const adapter = new MemoryAdapter({ currentIndex: 10 });
    const el = await mount(adapter);

    el.shadowRoot.querySelector('.reset').click();
    await settle(el);

    expect(flashcard(el).letter).toBe('A');
    await vi.waitFor(() => expect(adapter.progress.currentIndex).toBe(0));
  });

  it('falls back to A when loading progress fails', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const el = await mount({
      async load() {
        throw new Error('offline');
      },
      async save() {},
      async clear() {},
    });

    expect(flashcard(el).letter).toBe('A');
    expect(warn).toHaveBeenCalled();

    warn.mockRestore();
  });
});
