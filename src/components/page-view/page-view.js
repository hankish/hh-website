import { html, isServer } from 'lit';

import { ViewBase } from '../view-base/view-base.js';
import { backgroundStyles } from '../../styles/backgrounds.js';
import { pageViewStyles } from './page-view-styles.js';
import { LitScrollListener } from '../lit-scroll-nav/lit-scroll-listener.js';
import '../lit-scroll-nav/lit-scroll-nav.js';
import '../hh-doodle/hh-doodle.js';

/**
 * Every page but home. Light DOM holds the page's text: the title (slot "title"), the summary
 * (slot "summary"), and the sections and items (default slot). The shadow DOM draws the frame,
 * the doodle and the section nav.
 */
export class PageView extends ViewBase {
  static styles = [ViewBase.styles, backgroundStyles, pageViewStyles];

  static properties = {
    color: { type: String },
    shape: { type: String },
    itemFormat: { type: String, attribute: 'item-format' },
    sectionFormat: { type: String, attribute: 'section-format' },
    // [{ key, title }]
    sections: { type: Array },
    notFound: { type: Boolean, attribute: 'not-found' },

    _selectedKey: { type: String, state: true },
    _dialogOpen: { type: Boolean, state: true },
  };

  constructor() {
    super();

    this.color = '';
    this.shape = '';
    this.itemFormat = 'text';
    this.sectionFormat = 'none';
    this.sections = [];
    this.notFound = false;

    this._selectedKey = null;
    this._dialogOpen = false;
  }

  /*=== LIFECYCLE ===*/

  firstUpdated() {
    if (isServer) return;

    this.addEventListener('dialog-opened', () => { this._dialogOpen = true; });
    this.addEventListener('dialog-closed', () => { this._dialogOpen = false; });

    if (!this.hasScrollNav) return;

    this.scrollListener = new LitScrollListener(this.scrollingElement, this.sections, this);
    this.scrollingElement.addEventListener('scroll-items-changed', (event) => {
      this._selectedKey = event.detail.activeItem?.key;
    });

    // A section's own address (/startups) serves its page, so scroll to the section it names
    const pathKey = window.location.pathname.replace(/^\//, '').toLowerCase();
    if (this.sections.some(section => section.key === pathKey)) this.scrollToItem(pathKey);
  }

  disconnectedCallback() {
    super.disconnectedCallback();

    this.scrollListener?.unregister();
  }

  /*=== GETTERS ===*/

  get hasScrollNav() {
    return !this.notFound && this.sectionFormat === 'scroll-nav' && this.sections.length > 0;
  }

  get scrollingElement() {
    return this.shadowRoot.querySelector('main-wrapper');
  }

  get selectedKey() {
    return this._selectedKey || this.sections[0]?.key;
  }

  get templateElementClasses() {
    return this.notFound ? 'notFound' : `${this.color} ${this.shape}`;
  }

  /*=== HANDLERS ===*/

  scrollNavSelect(event) {
    this.scrollToItem(event.detail.key);
  }

  /*=== ACTIONS ===*/

  scrollToItem(key) {
    const target = this.querySelector(`#${CSS.escape(key)}`);
    if (!target) return;

    const scrollingElement = this.scrollingElement;
    const extraOffset = -189;
    const top = target.getBoundingClientRect().top
      - scrollingElement.getBoundingClientRect().top
      + scrollingElement.scrollTop;

    scrollingElement.scrollTo({ top: top + extraOffset, left: 0, behavior: 'smooth' });
  }

  /*=== RENDERING ===*/

  scrollNavTemplate(className = '') {
    return html`
      <lit-scroll-nav
        class="${className}"
        .items=${this.sections}
        selected-key="${this.selectedKey}"
        link-prefix="/"
        @scroll-nav-select=${this.scrollNavSelect}
      ></lit-scroll-nav>
    `;
  }

  get sideLeftTemplate() {
    return html`
      ${super.sideLeftTemplate}

      ${!this.hasScrollNav ? null : html`
        <tag-list>
          <h2>Sections</h2>
          ${this.scrollNavTemplate()}
        </tag-list>
      `}
    `;
  }

  get mainTemplate() {
    return html`
      <!-- #=== PAGE HEADER ===# -->
      <page-header>
        <page-title>
          <slot name="title"></slot>
        </page-title>

        ${this.notFound ? null : html`
          <hh-doodle shape="${this.shape}" class="${this.color} ${this.shape}"></hh-doodle>
        `}
      </page-header>

      <page-summary>
        <slot name="summary"></slot>
      </page-summary>

      <!-- #=== ITEM LIST ===# -->
      <item-list class="${this.itemFormat} ${this.sectionFormat}">
        <slot></slot>
      </item-list>

      <!-- #=== MOBILE TAG LIST (HIDDEN WHEN DIALOG IS OPEN) ===# -->
      ${(!this.hasScrollNav || this._dialogOpen) ? null : html`
        <tag-list>
          ${this.scrollNavTemplate('pill-mode')}
        </tag-list>
      `}
    `;
  }
}

customElements.define('page-view', PageView);
