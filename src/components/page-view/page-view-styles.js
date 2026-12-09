import { css } from 'lit';

// The page's own text (title, summary, sections and items) is light DOM, styled by the
// document styles. These styles draw the frame around it.
export const pageViewStyles = css`
  /*=== COLOR MODES ===*/

  container.blue {
    --page-color-light: var(--blue-4);
    --page-color-main: var(--blue-5);
  }
  container.green {
    --page-color-light: var(--green-4);
    --page-color-main: var(--green-5);
  }
  container.indigo {
    --page-color-light: var(--indigo-4);
    --page-color-main: var(--indigo-5);
  }
  container.orange {
    --page-color-light: var(--orange-4);
    --page-color-main: var(--orange-5);
  }
  container.purple {
    --page-color-light: var(--purple-4);
    --page-color-main: var(--purple-5);
  }
  container.red {
    --page-color-light: var(--red-4);
    --page-color-main: var(--red-5);
  }
  container.yellow {
    --page-color-light: var(--yellow-6);
    --page-color-main: var(--yellow-7);
  }

  /*=== CONTAINER STYLES ===*/

  container {
    background: var(--gray-0);
  }
  container.rectangle {
    background-image: var(--background-image-rectangle-1);
  }
  container.circle {
    background-image: var(--background-image-circle-1);
  }
  container.triangle {
    background-image: var(--background-image-triangle-1);
  }

  /*=== LEFT SIDEBAR STYLES ===*/

  side-left tag-list {
    display: block;
    margin-top: 30px;
    padding: 24px 0;
    border-top: 1px solid var(--gray-3);
    border-bottom: 1px solid var(--gray-3);
  }
  side-left tag-list h2 {
    margin-bottom: 18px;
  }

  /*=== MAIN BODY LAYOUT ===*/

  main {
    display: flex;
    flex-direction: column;
    padding-right: 0;
    position: relative;
  }

  page-header {
    flex: 0 0 auto;
    display: flex;
    flex-direction: row;
    padding: 0 8rem 0 24px;
    position: relative;
    border-left: 5px solid var(--page-color-main);
  }
  page-title {
    flex: 1 1 auto;
    margin-top: 12px;
    z-index: 2;
  }
  page-header hh-doodle {
    position: absolute;
    top: 0;
    right: 1.5rem;
    z-index: 1;
  }
  page-header hh-doodle.rectangle {
    top: 1.3rem;
    right: 2.5rem;
  }

  page-summary {
    display: block;
    flex: 0 0 auto;
    padding: 12px 24px;
    z-index: 3;
    border-left: 5px solid var(--page-color-main);
  }
  :host(:not([has-summary])) page-summary {
    display: none;
  }

  /*=== ITEM LIST ===*/

  item-list {
    display: block;
    min-height: calc(100% - 24px);
    border-left: 5px solid var(--page-color-main);
    padding: 12px 24px;
    z-index: 5;
  }
  item-list.scroll-nav {
    margin-bottom: 8rem;
  }
  @media(min-width: 1000px) {
    item-list.scroll-nav {
      margin-bottom: 24px;
    }
  }

  ::slotted(content-item) {
    display: flex;
    margin-bottom: 30px;
  }
  ::slotted(content-item:last-child) {
    margin-bottom: 0;
  }

  /*=== ITEM LIST - CARD AND IMAGE FORMATS ===*/

  item-list.card-icon, item-list.card-hero, item-list.image {
    display: flex;
    flex-wrap: wrap;
    align-items: stretch;
    padding: 12px;
  }
  item-list.card-icon ::slotted(content-item),
  item-list.card-hero ::slotted(content-item),
  item-list.image ::slotted(content-item) {
    flex: 1 1 calc(50% - 24px);
    margin: 12px;
    min-width: 17em;
  }

  /*=== TAG LIST (IN MAIN BODY) ===*/

  main tag-list {
    position: fixed;
    right: 12px;
    bottom: 0;
    left: 41px;
    padding: 12px 6px;
    background: white;
    border-top: 2px solid var(--gray-3-50);
    z-index: 5;
  }
  @media(min-width: 1000px) {
    main tag-list {
      display: none;
    }
  }
`;
