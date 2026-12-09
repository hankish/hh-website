import { css } from 'lit';

// The item's own text is light DOM, styled by the document styles. These styles lay out the
// card around it, the expandable body and the image dialog.
export const contentItemStyles = css`
  :host {
    display: inline-flex;
    position: relative;
  }

  #wrapper {
    width: 100%;
  }

  button {
    font: inherit;
    color: inherit;
    background: none;
    border: none;
    padding: 0;
    cursor: pointer;
  }

  /*=== BODY ===*/

  .body {
    display: block;
    font-size: 1em;
    line-height: 125%;
    font-weight: 200;
    letter-spacing: 0.5px;
  }
  .body.expandable .body-text {
    max-height: 3.9em;
    overflow: hidden;
    transition: all 2s;
  }
  .body.expandable.expanded .body-text {
    max-height: 100rem;
  }
  .body .expand-toggle {
    display: block;
    border-top: 1px solid var(--gray-4-70);
    margin-top: 0;
    transition: all 1s;
  }
  .body.expanded .expand-toggle {
    margin-top: 1rem;
  }
  .body .expand-toggle button {
    display: block;
    width: 100%;
    text-align: center;
    color: var(--gray-4-70);
    padding: 0.5rem;
  }

  /*=== CARD ICON FORMAT ===*/

  .card-icon-format {
    display: flex;
    padding: 1rem;
    background: var(--gray-0-30);
    border: 0.5px solid var(--gray-1);
    border-radius: 9px;
  }
  .card-icon-format .text-panel {
    flex: 1 1 auto;
  }
  .card-icon-format .icon {
    flex: 0 0 auto;
    width: 5rem;
    margin-left: 1rem;
  }
  .card-icon-format .body {
    font-size: 0.9rem;
  }

  /*=== CARD HERO FORMAT ===*/

  .card-hero-format {
    display: flex;
    flex-direction: column;
    background: var(--gray-0-30);
    border: 0.5px solid var(--gray-1);
    border-radius: 9px;
    overflow: hidden;
  }
  .card-hero-format .header-panel {
    flex: 0 0 auto;
    display: flex;
    justify-content: flex-start;
    margin: 1rem 0;
    padding: 0 1rem;
  }
  .card-hero-format .header-panel .icon {
    flex: 0 0 auto;
    width: 2.5rem;
    margin: 0 1rem 0 0;
  }
  .card-hero-format .header-panel .title {
    flex: 1 1 auto;
  }
  .card-hero-format .image {
    flex: 0 0 10rem;
    display: flex;
    flex-direction: row;
    align-items: center;
    overflow: hidden;
    border-top: 1px solid var(--gray-1);
    border-bottom: 1px solid var(--gray-1);
  }
  .card-hero-format .image.linked {
    cursor: pointer;
  }
  .card-hero-format .body {
    font-size: 0.9rem;
    line-height: 140%;
    margin: 1rem;
  }

  /*=== IMAGE FORMAT ===*/

  .image-format {
    display: flex;
    flex-direction: column;
    width: 100%;
    background: var(--gray-0-50);
    border: 1px solid var(--gray-1);
    border-radius: 2px;
    overflow: hidden;
    background-size: cover;
    background-position: center center;
    cursor: pointer;
  }
  .image-format .overlay {
    min-height: 17rem;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    background: linear-gradient(
      0deg,
      var(--purple-5, rgba(0, 0, 0, 0.9)) 0%,
      var(--purple-5, rgba(0, 0, 0, 0.9)) 20%,
      transparent 100%
    );
    color: white;
    text-shadow: 0px 0px 3px rgba(0, 0, 0, 0.4);
  }
  .image-format .title {
    flex: 0 0 auto;
    padding: 1rem;
  }
  .image-format .body {
    flex: 0 0 auto;
    font-size: 0.9rem;
    line-height: 140%;
    margin: 0 1rem 1rem 1rem;
  }

  /*=== IMAGE DIALOG ===*/

  #image-dialog {
    --dialog-header-height: 4rem;

    width: 100vw;
    max-width: 100vw;
    height: 100dvh;
    max-height: 100dvh;
    margin: 0;
    padding: 0;
    border: none;
    background: transparent;
    color: white;
    overflow: hidden;
  }
  #image-dialog[open] {
    display: block;
  }
  #image-dialog::backdrop {
    background: rgba(0, 0, 0, 0.82);
  }

  dialog-header {
    position: absolute;
    top: 0;
    right: 0;
    left: 0;
    height: var(--dialog-header-height);
    display: flex;
    flex-direction: row;
    align-items: center;
    padding: 0 2rem;
    background: rgba(255, 255, 255, 0.1);
    border-bottom: 1px solid rgba(255, 255, 255, 0.6);
    z-index: 13;
  }
  dialog-header .dialog-title {
    flex: 1 1 auto;
    margin: 0;
    font-size: 1.2rem;
    line-height: 100%;
  }
  dialog-header button {
    flex: 0 0 auto;
    display: inline-flex;
    font-size: 1.6rem;
  }

  image-carousel {
    position: absolute;
    top: var(--dialog-header-height);
    right: 0;
    bottom: 0;
    left: 0;
    display: flex;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
    z-index: 11;
  }
  ::slotted(figure) {
    flex: 0 0 100%;
    scroll-snap-align: start;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
    margin: 0;
  }

  .carousel-button {
    position: absolute;
    top: 50%;
    z-index: 12;
    font-size: 2rem;
    transform: translateY(-50%);
    opacity: 0.8;
  }
  .carousel-button:hover, .carousel-button:focus {
    opacity: 1;
  }
  .carousel-button.previous {
    left: 1rem;
  }
  .carousel-button.next {
    right: 1rem;
  }
`;
