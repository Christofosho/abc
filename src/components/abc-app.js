import { LitElement, css, html } from 'lit';
import { ALPHABET } from '../data/alphabet.js';
import { LocalStorageAdapter } from '../adapters/local-storage-adapter.js';
import { debounce } from '../utils/debounce.js';
import { normalizeIndex } from '../utils/progress.js';
import './abc-flashcard.js';

const TAP_COOLDOWN_MS = 500;

/**
 * Owns alphabet state and persistence. The storage layer is injected through
 * `adapter`, so a future remote progress store can be dropped in without
 * touching the UI.
 */
export class AbcApp extends LitElement {
  static properties = {
    adapter: { attribute: false },
    currentIndex: { type: Number, state: true },
    _ready: { state: true },
  };

  static styles = css`
    :host {
      display: block;
      min-height: 100dvh;
    }

    .app {
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 1.25rem;
      min-height: 100dvh;
      padding: clamp(1rem, 4vw, 2.5rem);
    }

    .loading {
      margin: 0;
      color: #a1a1aa;
      font-family: system-ui, sans-serif;
      font-size: 1.25rem;
    }

    .reset {
      padding: 0.55rem 1.1rem;
      border: 2px solid rgba(161, 98, 7, 0.35);
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.55);
      color: #92400e;
      font-family: system-ui, sans-serif;
      font-size: 0.85rem;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      cursor: pointer;
      touch-action: manipulation;
      -webkit-tap-highlight-color: transparent;
    }

    .reset:hover {
      background: rgba(255, 255, 255, 0.85);
    }

    .reset:focus-visible {
      outline: 0.3rem solid #2563eb;
      outline-offset: 0.25rem;
    }

    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
    }
  `;

  constructor() {
    super();
    this.adapter = null;
    this.currentIndex = 0;
    this._ready = false;
    this._readyPromise = Promise.resolve();
    this._advance = debounce(() => this._advanceNow(), TAP_COOLDOWN_MS);
  }

  connectedCallback() {
    super.connectedCallback();
    this._readyPromise = this._init();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._advance.cancel();
  }

  /** Resolves once saved progress has loaded. Handy for tests. */
  get ready() {
    return this._readyPromise;
  }

  get letter() {
    return ALPHABET[this.currentIndex];
  }

  async _init() {
    if (!this.adapter) {
      this.adapter = new LocalStorageAdapter();
    }

    try {
      const saved = await this.adapter.load();
      this.currentIndex = normalizeIndex(saved?.currentIndex, ALPHABET.length);
    } catch (error) {
      console.warn('Could not load progress; starting from A.', error);
      this.currentIndex = 0;
    }

    this._ready = true;
  }

  _advanceNow() {
    this.currentIndex = (this.currentIndex + 1) % ALPHABET.length;
    this._persist();
  }

  async _persist() {
    try {
      await this.adapter.save({ currentIndex: this.currentIndex });
    } catch (error) {
      console.warn('Could not save progress.', error);
    }
  }

  _onAdvance() {
    this._advance();
  }

  async _reset() {
    this.currentIndex = 0;
    try {
      await this.adapter.clear();
    } catch (error) {
      console.warn('Could not reset progress.', error);
    }
  }

  render() {
    if (!this._ready) {
      return html`<main class="app"><p class="loading">Loading…</p></main>`;
    }

    return html`
      <main class="app">
        <h1 class="sr-only">ABC Flash Cards</h1>
        <abc-flashcard
          .letter=${this.letter}
          .index=${this.currentIndex}
          .total=${ALPHABET.length}
          .letters=${ALPHABET}
          @advance=${this._onAdvance}
        ></abc-flashcard>
        <button class="reset" type="button" @click=${this._reset}>
          Start over
        </button>
      </main>
    `;
  }
}

customElements.define('abc-app', AbcApp);
