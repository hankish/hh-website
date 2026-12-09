import { LitElement, html, isServer } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import { styleMap } from 'lit/directives/style-map.js';

import { contentItemStyles } from './content-item-styles.js';

/**
 * One item in a page section, drawn in one of four formats: text, card-icon, card-hero or image.
 * Light DOM holds the item's text and pictures, in the slots overline, title, subtitle, body,
 * icon, image and images (one figure per picture, shown in the dialog).
 */
export class ContentItem extends LitElement {
  static styles = contentItemStyles;

  static properties = {
    format: { type: String },
    itemTitle: { type: String, attribute: 'item-title' },
    link: { type: String },
    // The picture behind the image format
    cover: { type: String },
    imageCount: { type: Number, attribute: 'image-count' },
    hasBody: { type: Boolean, attribute: 'has-body' },
    hasIcon: { type: Boolean, attribute: 'has-icon' },
    hasImage: { type: Boolean, attribute: 'has-image' },
    expandable: { type: Boolean },

    _expanded: { type: Boolean, state: true },
  };

  constructor() {
    super();

    this.format = 'text';
    this.itemTitle = '';
    this.link = null;
    this.cover = null;
    this.imageCount = 0;
    this.hasBody = false;
    this.hasIcon = false;
    this.hasImage = false;
    this.expandable = false;

    this._expanded = false;
  }

  /*=== GETTERS ===*/

  get imageDialog() {
    return this.shadowRoot.querySelector('#image-dialog');
  }

  get imageCarousel() {
    return this.shadowRoot.querySelector('image-carousel');
  }

  /*=== HANDLERS ===*/

  imageClick(event) {
    event.preventDefault();

    if (this.link) {
      window.open(this.link, '_blank', 'noopener');
    } else if (this.imageCount) {
      this.imageDialog.showModal();
      this.fire('dialog-opened');
    }
  }

  imageDialogClose() {
    this.fire('dialog-closed');
  }

  closeImageDialog() {
    this.imageDialog.close();
  }

  toggleBodyExpanded() {
    this._expanded = !this._expanded;
  }

  carouselStep(direction) {
    const carousel = this.imageCarousel;

    carousel.scrollBy({ left: direction * carousel.offsetWidth, behavior: 'smooth' });
  }

  /*=== ACTIONS ===*/

  fire(name) {
    if (isServer) return;

    this.dispatchEvent(new CustomEvent(name, {
      detail: { dialog: 'image-dialog' },
      bubbles: true,
      composed: true,
    }));
  }

  /*=== RENDERING ===*/

  render() {
    if (this.format === 'card-icon') return this.cardIconFormatTemplate;
    if (this.format === 'card-hero') return this.cardHeroFormatTemplate;
    if (this.format === 'image') return this.imageFormatTemplate;

    return this.textFormatTemplate;
  }

  get bodyTemplate() {
    if (!this.hasBody) return null;

    return html`
      <div class=${classMap({ body: true, expandable: this.expandable, expanded: this._expanded })}>
        <div class="body-text"><slot name="body"></slot></div>

        ${!this.expandable ? null : html`
          <div class="expand-toggle">
            <button @click=${this.toggleBodyExpanded} aria-expanded="${this._expanded}">
              ${this._expanded ? html`
                <ion-icon name="chevron-up-outline"></ion-icon>
                Hide Full Text
                <ion-icon name="chevron-up-outline"></ion-icon>
              ` : html`
                <ion-icon name="chevron-down-outline"></ion-icon>
                Show Full Text
                <ion-icon name="chevron-down-outline"></ion-icon>
              `}
            </button>
          </div>
        `}
      </div>
    `;
  }

  get imageDialogTemplate() {
    if (!this.imageCount) return null;

    return html`
      <dialog id="image-dialog" @close=${this.imageDialogClose}>
        <dialog-header>
          <span class="dialog-title">${this.itemTitle}</span>
          <button @click=${this.closeImageDialog} aria-label="Close">
            <ion-icon name="close"></ion-icon>
          </button>
        </dialog-header>

        <image-carousel>
          <slot name="images"></slot>
        </image-carousel>

        ${this.imageCount < 2 ? null : html`
          <button
            class="carousel-button previous"
            aria-label="Previous picture"
            @click=${() => this.carouselStep(-1)}
          ><ion-icon name="chevron-back-outline"></ion-icon></button>
          <button
            class="carousel-button next"
            aria-label="Next picture"
            @click=${() => this.carouselStep(1)}
          ><ion-icon name="chevron-forward-outline"></ion-icon></button>
        `}
      </dialog>
    `;
  }

  get textFormatTemplate() {
    return html`
      <div id="wrapper" class="text-format">
        <slot name="overline"></slot>
        <slot name="title"></slot>
        ${this.bodyTemplate}
      </div>
    `;
  }

  get imageFormatTemplate() {
    return html`
      ${this.imageDialogTemplate}

      <div
        id="wrapper"
        class="image-format"
        style=${styleMap({ backgroundImage: this.cover ? `url("${this.cover}")` : null })}
        @click=${this.imageClick}
      >
        <div class="overlay">
          <div class="title"><slot name="title"></slot></div>
          ${this.bodyTemplate}
        </div>
      </div>
    `;
  }

  get cardIconFormatTemplate() {
    return html`
      <div id="wrapper" class="card-icon-format">
        <div class="text-panel">
          <slot name="overline"></slot>
          <slot name="title"></slot>
          ${this.bodyTemplate}
        </div>

        ${!this.hasIcon ? null : html`<div class="icon"><slot name="icon"></slot></div>`}
      </div>
    `;
  }

  get cardHeroFormatTemplate() {
    return html`
      <div id="wrapper" class="card-hero-format">
        <div class="header-panel">
          ${!this.hasIcon ? null : html`<div class="icon"><slot name="icon"></slot></div>`}
          <div class="title">
            <slot name="title"></slot>
            <slot name="subtitle"></slot>
          </div>
        </div>

        ${!this.hasImage ? null : html`
          <div class=${classMap({ image: true, linked: !!this.link })} @click=${this.imageClick}>
            <slot name="image"></slot>
          </div>
        `}

        ${this.bodyTemplate}
      </div>
    `;
  }
}

customElements.define('content-item', ContentItem);
