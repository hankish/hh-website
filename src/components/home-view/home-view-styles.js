import { css } from 'lit';

export const homeViewStyles = css`
  /*=== MAIN BODY LAYOUT ===*/

  main-inner {
    flex: 1 1 auto;
    min-height: 20rem;

    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: space-between;

    padding-left: 20px;
  }
  main-inner::before {
    content: ' ';
    display: block;
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    width: 5px;
    
    background: linear-gradient(180deg, var(--gray-2) 0%, var(--gray-6) 100%);
  }
  @media(min-width: 1200px) {
    main-inner {
      padding-left: 30px;
    }
  }

  /*=== MAIN BODY HEADER ===*/

  page-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    width: 100%;
  }

  ::slotted(h1) {
    flex: 0 0 5em;
    margin: 0 0 24px 0;

    font-size: 3rem;
    font-weight: 900;
    max-width: 5em;
  }

  #external-links-button {
    flex: 0 0 auto;
    cursor: pointer;
    background: none;
    border: none;
    font-family: inherit;
    
    display: inline-flex;
    justify-content: center;

    font-size: 2rem;
    padding: 12px;

    color: var(--gray-4);
    transition: color 0.3s;
  }
  #external-links-button:focus, #external-links-button:hover {
    color: var(--gray-6);
  }
  @media(min-width: 1000px) {
    #external-links-button {
      display: none;
    }
  }

  #external-links-menu {
    position: fixed;
    inset: auto;
    margin: 0;
    padding: 8px 0;
    min-width: 12rem;

    background: white;
    border: none;
    border-radius: 4px;
    box-shadow:
      0 5px 5px -3px rgba(0, 0, 0, 0.2),
      0 8px 10px 1px rgba(0, 0, 0, 0.14),
      0 3px 14px 2px rgba(0, 0, 0, 0.12);
  }
  #external-links-menu ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  #external-links-menu a {
    display: flex;
    align-items: center;
    padding: 0 16px;
    height: 48px;
    font-size: 1rem;
  }
  #external-links-menu a, #external-links-menu a:visited {
    color: var(--gray-7);
    text-decoration: none;
    transition: color 0.3s;
  }
  #external-links-menu a:focus, #external-links-menu a:hover {
    color: var(--gray-9);
    background: var(--gray-0);
  }
  #external-links-menu a ion-icon {
    margin-right: 6px;
  }

  /*=== PAGE LIST ===*/

  page-list {
    display: block;
    font-size: 1.25rem;
    line-height: 1.2em;
  }
  page-item {
    display: flex;
    flex-direction: row;
    align-items: center;

    height: 1.5rem;
    padding: 0.4rem 0;
  }

  page-item.red {
    --item-color-dark: var(--red-6);
    --item-color-medium: var(--red-4);
    --item-color-light: var(--red-3);
  }
  page-item.orange {
    --item-color-dark: var(--orange-6);
    --item-color-medium: var(--orange-4);
    --item-color-light: var(--orange-3);
  }
  page-item.yellow {
    --item-color-dark: var(--yellow-6);
    --item-color-medium: var(--yellow-4);
    --item-color-light: var(--yellow-3);
  }
  page-item.green {
    --item-color-dark: var(--green-6);
    --item-color-medium: var(--green-4);
    --item-color-light: var(--green-3);
  }
  page-item.blue {
    --item-color-dark: var(--blue-6);
    --item-color-medium: var(--blue-4);
    --item-color-light: var(--blue-3);
  }
  page-item.indigo {
    --item-color-dark: var(--indigo-6);
    --item-color-medium: var(--indigo-4);
    --item-color-light: var(--indigo-3);
  }
  page-item.purple {
    --item-color-dark: var(--purple-6);
    --item-color-medium: var(--purple-4);
    --item-color-light: var(--purple-3);
  }

  page-item label {
    z-index: 2;
  }
  page-item a {
    white-space: nowrap;
    text-decoration: none;
    font-weight: 300;
    
    color: var(--gray-7);
    transition: color 0.3ms;
  }
  page-item.hover a, page-item.hover a:visited {
    color: var(--item-color-dark); 
  }

  /*=== PAGE LIST - CONNECTOR LINES ===*/
  
  connector-line {
    flex: 1 1 auto;
    height: 0.15rem;
    margin: 0 0.4rem;
    background: transparent;
    transition: background 700ms;
  }
  page-item.hover connector-line {
    background: var(--item-color-light);
  }

  /*=== PAGE LIST - SHAPES ===*/

  hh-shape {
    transition: margin 700ms;
    --hh-shape-color: var(--item-color-medium);

    z-index: 1;
  }
`;
