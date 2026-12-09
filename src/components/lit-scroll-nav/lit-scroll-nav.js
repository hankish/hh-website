import { LitElement, html, css } from 'lit';
import { classMap } from 'lit/directives/class-map.js';

/**
 * A list of links to the sections of a page. It draws the links on the server, so they work
 * before any script runs. Once hydrated, a plain click asks the page to scroll instead of
 * following the link, by firing `scroll-nav-select` with the section key.
 */
export class LitScrollNav extends LitElement {
  static properties = {
    // [{ key, title }]
    items: { type: Array },
    selectedKey: { type: String, attribute: 'selected-key' },
    linkPrefix: { type: String, attribute: 'link-prefix' },
  };

  constructor() {
    super();

    this.items = [];
    this.selectedKey = null;
    this.linkPrefix = '#';
  }

  /*=== HANDLERS ===*/

  itemClick(event) {
    // Let the visitor open a section in a new tab
    if (event.metaKey || event.shiftKey || event.ctrlKey) return;

    event.preventDefault();

    this.dispatchEvent(new CustomEvent('scroll-nav-select', {
      detail: { key: event.currentTarget.dataset.key },
      bubbles: true,
      composed: true,
    }));
  }

  /*=== STYLES ===*/

  static styles = css`
    :host {
      display: block;
      font-size: 1em;
    }

    ul {
      list-style: none;
      margin: 0;
      padding: 0;
    }
    li {
      display: block;
      margin: 12px 0;
      padding: 0;
      font-weight: 200;
    }
    li.selected {
      font-weight: 600;
    }
    li > a {
      display: flex;
      align-items: center;
      transition: all 0.2s;
    }
    li > a, li > a:visited {
      color: var(--gray-5);
      text-decoration: none;
      transition: color 0.3s;
    }
    li > a:hover {
      color: var(--gray-6);
    }
    li.selected > a, li.selected > a:visited {
      color: var(--gray-7);
    }
    li > a > ion-icon {
      margin-right: 6px;
      flex: 0 0 auto;
    }

    /*=== PILL MODE ===*/

    :host(.pill-mode) ul {
      display: flex;
      flex-wrap: wrap;
    }
    :host(.pill-mode) li {
      display: inline-block;
      flex: 0 0 auto;
      margin: 3px;
    }
    :host(.pill-mode) li > a {
      border: 0.5px solid var(--lsn-pill-border-color, var(--gray-3-50));
      border-radius: 500px;
      padding: 3.75px 12.25px 3px 12.25px;
      line-height: 150%;
    }
    :host(.pill-mode) li > a:hover {
      background: var(--lsn-pill-background, var(--gray-0-30));
    }
    :host(.pill-mode) li > a > ion-icon {
      display: none;
    }
    :host(.pill-mode) li.selected > a {
      border-width: 1px;
      padding: 3px 12px;
      background: var(--lsn-pill-background-selected, var(--gray-0-70));
    }
  `;

  /*=== RENDERING ===*/

  render() {
    return html`
      <ul>
        ${this.items.map(item => html`
          <li class=${classMap({ selected: item.key === this.selectedKey })}>
            <a
              href="${this.linkPrefix + item.key}"
              data-key="${item.key}"
              @click=${this.itemClick}
            ><ion-icon name="caret-forward-outline"></ion-icon> ${item.title}</a>
          </li>
        `)}
      </ul>
    `;
  }
}

customElements.define('lit-scroll-nav', LitScrollNav);
