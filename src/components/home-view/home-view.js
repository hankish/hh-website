import { html, isServer } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import { styleMap } from 'lit/directives/style-map.js';

import { ViewBase } from '../view-base/view-base.js';
import { homeViewStyles } from './home-view-styles.js';
import '../hh-shape/hh-shape.js';

/**
 * The home page. Light DOM holds the h1 (slot "title") and the list of internal links
 * (slot "links"); the shadow DOM draws the external links menu and the page list with its shapes.
 */
export class HomeView extends ViewBase {
  static styles = [ViewBase.styles, homeViewStyles];

  static properties = {
    _hoverKey: { type: String, state: true },
  };

  constructor() {
    super();

    this._hoverKey = null;
  }

  /*=== HANDLERS ===*/

  pageItemEnter(event) {
    this._hoverKey = event.currentTarget.dataset.key;
  }

  pageItemLeave(event) {
    if (this._hoverKey === event.currentTarget.dataset.key) this._hoverKey = null;
  }

  // The menu is a native popover; this places it under the button that opened it.
  externalLinksMenuToggle(event) {
    if (isServer || event.newState !== 'open') return;

    const button = this.shadowRoot.querySelector('#external-links-button');
    const menu = event.currentTarget;
    const rect = button.getBoundingClientRect();

    menu.style.top = `${rect.bottom}px`;
    menu.style.left = `${Math.max(8, rect.right - menu.offsetWidth)}px`;
  }

  /*=== GETTERS ===*/

  get mainNavItems() {
    return this.nav?.mainNavItems || [];
  }

  /*=== RENDERING ===*/

  get sideLeftTemplate() {
    return null;
  }

  get mainTopNavTemplate() {
    return null;
  }

  get mainTemplate() {
    return html`
      <!-- #=== EXTERNAL LINKS DROPDOWN MENU ===# -->
      <div id="external-links-menu" popover @toggle=${this.externalLinksMenuToggle}>
        <ul>
          ${this.externalLinks.map(link => html`
            <li>
              <a href="${link.url}" target="_blank" rel="noopener">
                <ion-icon name="${link.icon}"></ion-icon>
                <span class="title">${link.title}</span>
              </a>
            </li>
          `)}
        </ul>
      </div>

      <!-- #=== HEADER ===# -->
      <page-header>
        <slot name="title"></slot>

        <button
          id="external-links-button"
          popovertarget="external-links-menu"
          aria-label="External links"
        >
          <ion-icon name="link"></ion-icon>
          <ion-icon name="caret-down-outline"></ion-icon>
        </button>
      </page-header>

      <main-inner>
        <!-- #=== LINK LIST ===# -->
        <slot name="links"></slot>

        <!-- #=== PAGE NAV LIST ===# -->
        <page-list>
          ${this.mainNavItems.map(page => this.pageItemTemplate(page))}
        </page-list>
      </main-inner>
    `;
  }

  pageItemTemplate(page) {
    if (!page.key) {
      return html`
        <page-item class="${page.color}">
          <connector-line></connector-line>
          <hh-shape
            shape=${page.shape}
            style=${styleMap({
              width: `${page.width}rem`,
              height: `${page.height}rem`,
              marginRight: `${page.offset}rem`,
            })}
          ></hh-shape>
        </page-item>
      `;
    }

    const hover = (this._hoverKey === page.key);

    return html`
      <page-item
        class=${classMap({ [page.color]: true, hover })}
        data-key="${page.key}"
        @mouseenter=${this.pageItemEnter}
        @mouseleave=${this.pageItemLeave}
      >
        <label>
          <a href="/${page.key}">${page.title}</a>
        </label>
        <connector-line
          style=${styleMap({
            marginRight: (page.shape === 'triangle') ? `calc(-${page.width}rem / 7)` : '12px',
          })}
        ></connector-line>
        <hh-shape
          shape=${page.shape}
          style=${styleMap({
            width: `${page.width}rem`,
            height: `${page.height}rem`,
            marginRight: hover ? `calc(50% - ${page.width}rem / 2)` : `${page.offset}rem`,
          })}
        ></hh-shape>
      </page-item>
    `;
  }
}

customElements.define('home-view', HomeView);
