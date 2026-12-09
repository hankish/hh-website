import { LitElement, html } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';

import { viewBaseStyles } from './view-base-styles.js';

/**
 * The shell every view shares: left sidebar, main column with the mobile top nav, right sidebar.
 * It is rendered on the server, so it gets the site nav as a `nav` attribute (JSON) rather than
 * loading it. Views put their own content in light DOM and place it with slots.
 */
export class ViewBase extends LitElement {
  // The color variables are set once on :root by the document styles, and inherit from there
  static styles = viewBaseStyles;

  static properties = {
    // { mainPages: [{ key, title, color, shape, offset }], externalLinks: [{ title, ... }] }
    nav: { type: Object },
  };

  constructor() {
    super();

    this.nav = { mainPages: [], externalLinks: [] };
  }

  /*=== GETTERS ===*/

  get mainPages() {
    return this.nav?.mainPages || [];
  }

  get externalLinks() {
    return this.nav?.externalLinks || [];
  }

  // Overwrite this to add extra classes to the elements in the template
  get templateElementClasses() {
    return '';
  }

  /*=== RENDERING ===*/

  // Overwrite this in sub elements if needed
  get sideLeftTemplate() {
    return html`
      <!-- #=== RETURN HOME LINK ===# -->
      <home-link-panel>
        <a href="/">
          <ion-icon name="arrow-back"></ion-icon>
          Back Home
        </a>
      </home-link-panel>

      <!-- #=== PAGE NAV LIST ===# -->
      <page-list>
        ${this.mainPages.map(page => html`
          <page-item class="${page.color} ${page.shape}">
            <a href="/${page.key}">${page.title}</a>
            <spacer style=${styleMap({ width: `${page.offset / 2}rem` })}></spacer>
          </page-item>
        `)}
      </page-list>
    `;
  }

  // Overwrite this in sub elements if needed
  get sideRightTemplate() {
    return html`
      <h2>External Links</h2>

      <ul id="external-link-list">
        ${this.externalLinks.map(link => html`
          <li>
            <a href="${link.url}" target="_blank" rel="noopener">
              <ion-icon name="${link.icon}"></ion-icon>
              <span class="title">${link.title}</span>
              <span class="narrowTitle">${link.narrowTitle}</span>
            </a>
          </li>
        `)}
      </ul>
    `;
  }

  // Overwrite this in sub elements (if you want to exclude the top nav)
  get mainTopNavTemplate() {
    return html`
      <!-- #=== PAGE NAV LIST ===# -->
      <main-top-nav>
        <home-link>
          <a href="/"><ion-icon name="arrow-back"></ion-icon> Back Home</a>
        </home-link>
        <page-links>
          ${this.mainPages.map(page => html`
            <a href="/${page.key}" class="${page.color} ${page.shape}">${page.title}</a>
          `)}
        </page-links>
      </main-top-nav>
    `;
  }

  // Overwrite this in sub elements (or there won't be any page content)
  get mainTemplate() {
    return html`<slot></slot>`;
  }

  render() {
    return html`
      <container class="${this.templateElementClasses}">
        <side-left class="${this.templateElementClasses}">
          ${this.sideLeftTemplate}
        </side-left>

        <main-wrapper>
          ${this.mainTopNavTemplate}

          <main class="${this.templateElementClasses}">
            ${this.mainTemplate}
          </main>
        </main-wrapper>

        <side-right class="${this.templateElementClasses}">
          ${this.sideRightTemplate}
        </side-right>
      </container>
    `;
  }
}
