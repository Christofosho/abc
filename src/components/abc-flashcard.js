import { LitElement, css, html } from 'lit';

/**
 * The big tappable letter card plus a decorative alphabet progress strip.
 *
 * Emits an `advance` event when tapped. Debouncing is handled by the app so
 * the card stays presentational and easy to reuse.
 */
export class AbcFlashcard extends LitElement {
  static properties = {
    letter: { type: String },
    index: { type: Number },
    total: { type: Number },
    letters: { attribute: false },
  };

  static styles = css`
    :host {
      display: block;
      font-family:
        system-ui,
        -apple-system,
        'Segoe UI',
        Roboto,
        sans-serif;
      color: #3f3f46;
    }

    .card {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      box-sizing: border-box;
      width: 100%;
      max-width: 34rem;
      min-height: min(56vh, 30rem);
      margin: 0 auto;
      padding: 1.5rem;
      border: none;
      border-radius: 2.25rem;
      background: linear-gradient(155deg, #fde68a 0%, #fca5a5 65%, #f9a8d4 100%);
      box-shadow:
        0 1.5rem 3rem rgba(120, 53, 15, 0.18),
        inset 0 0.25rem 0 rgba(255, 255, 255, 0.5);
      cursor: pointer;
      touch-action: manipulation;
      -webkit-tap-highlight-color: transparent;
      user-select: none;
      transition:
        transform 120ms ease,
        box-shadow 120ms ease;
    }

    .card:active {
      transform: scale(0.975);
      box-shadow:
        0 0.75rem 1.5rem rgba(120, 53, 15, 0.22),
        inset 0 0.25rem 0 rgba(255, 255, 255, 0.4);
    }

    .card:focus-visible {
      outline: 0.4rem solid #2563eb;
      outline-offset: 0.4rem;
    }

    .letter {
      font-size: clamp(9rem, 46vw, 22rem);
      font-weight: 800;
      line-height: 0.8;
      letter-spacing: -0.04em;
      color: #7c2d12;
      text-shadow: 0 0.35rem 0 rgba(255, 255, 255, 0.45);
    }

    .hint {
      margin-top: 1.5rem;
      font-size: clamp(0.85rem, 2.5vw, 1.15rem);
      font-weight: 700;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: #9a3412;
      opacity: 0.7;
    }

    .alphabet {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 0.35rem;
      max-width: 34rem;
      margin: 1.5rem auto 0;
      padding: 0;
      list-style: none;
    }

    .alphabet li {
      display: grid;
      place-items: center;
      width: 1.7rem;
      height: 1.7rem;
      border-radius: 0.55rem;
      background: rgba(254, 249, 195, 0.85);
      color: #a16207;
      font-size: 0.85rem;
      font-weight: 700;
    }

    .alphabet li.current {
      background: #f97316;
      color: #fff;
      transform: scale(1.15);
      box-shadow: 0 0.2rem 0.5rem rgba(249, 115, 22, 0.45);
    }

    .progress {
      margin: 0.9rem 0 0;
      color: #71717a;
      font-size: 0.95rem;
      font-weight: 600;
      letter-spacing: 0.06em;
      text-align: center;
    }

    @media (prefers-reduced-motion: reduce) {
      .card,
      .alphabet li {
        transition: none;
      }
    }
  `;

  constructor() {
    super();
    this.letter = 'A';
    this.index = 0;
    this.total = 26;
    this.letters = [];
  }

  get _progressLabel() {
    return `Letter ${this.index + 1} of ${this.total}`;
  }

  _advance() {
    this.dispatchEvent(
      new CustomEvent('advance', { bubbles: true, composed: true }),
    );
  }

  render() {
    return html`
      <button
        class="card"
        type="button"
        aria-label="Letter ${this.letter}. Tap to go to the next letter."
        @click=${this._advance}
      >
        <span class="letter">${this.letter}</span>
        <span class="hint">tap for next</span>
      </button>

      <ol class="alphabet" aria-hidden="true">
        ${this.letters.map(
          (letter, i) => html`
            <li class=${i === this.index ? 'current' : ''}>${letter}</li>
          `,
        )}
      </ol>

      <p class="progress" aria-live="polite">${this._progressLabel}</p>
    `;
  }
}

customElements.define('abc-flashcard', AbcFlashcard);
