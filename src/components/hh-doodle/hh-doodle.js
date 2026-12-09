import { LitElement, html, isServer } from 'lit';

import { hhDoodleStyles } from './hh-doodle-styles.js';

// css-doodle draws in the browser only, so it is loaded there and never on the server.
if (!isServer) import('css-doodle');

export class HhDoodle extends LitElement {
  static styles = hhDoodleStyles;

  static properties = {
    shape: { type: String },
  };

  /*=== RENDERING ===*/

  get circleDoodle() {
    return html`
      <css-doodle>
        :doodle {
          @grid: 3 / 6rem;
          --x-rotate-doodle: 0deg;
        }
        :doodle(:hover) {
          --x-rotate-doodle: 360deg;
        }

        @place-cell: center;
        @size: calc(100% * (@i / @size));

        border-radius: 50%;
        background: conic-gradient(
          @stripe(
            transparent @r(30%, 80%),
            @pick(var(--c-3-30), var(--c-4-30), var(--c-5-30))
          )
        );
        transform: rotate(calc(
          @r(360deg)
          + (var(--x-rotate-doodle) * @r(-1, 1))
        ));

        transition: transform 1s;
      </css-doodle>
    `;
  }

  get triangleDoodle() {
    return html`
      <css-doodle>
        :doodle {
          @grid: 5 / 5rem;
          --x-rotate-doodle: 0deg;
          --x-rotate-item: 0deg;
        }
        :doodle(:hover) {
          --x-rotate-doodle: 45deg;
        }

        @shape: triangle;
        background: var(--c-4);
        opacity: calc(0.1 + (0.75 * (@i / @size)));
        transform:
          rotate(calc(
            (360deg * (@i / @size))
            + var(--x-rotate-doodle)
            + var(--x-rotate-item)
          ))
          scale(1.7);

        :hover {
          --x-rotate-item: 360deg;
          opacity: 1;
        }

        transition: all 1s;
      </css-doodle>
    `;
  }

  get squareDoodle() {
    return html`
      <css-doodle>
        :doodle {
          @grid: 4 / 4rem;
          --transform-base: 1;
          --item-rotate: 0deg;
        }
        :doodle(:hover) {
          --transform-base: 0;
        }
        :hover {
          --item-rotate: 360deg;
        }

        transform:
          scale(calc(
            1 + (var(--transform-base) * @pick(0, 0, 1, 2))
          ))
          rotate(var(--item-rotate));

        @nth(3n + 0) {
          background: var(--c-3-30);
        }
        @nth(3n + 1) {
          border: 0.25px solid var(--c-3);
        }

        transition: transform 1s;
      </css-doodle>
    `;
  }
  render() {
    if (this.shape === 'circle') return this.circleDoodle;
    if (this.shape === 'triangle') return this.triangleDoodle;

    return this.squareDoodle;
  }
}

customElements.define('hh-doodle', HhDoodle);
