import { css, unsafeCSS } from 'lit';

import { colorStyles } from './colors.js';

// The colors are written for a component's :host; on the page they belong on :root, so that
// light DOM content (and every shadow root) can use them.
const rootColorStyles = unsafeCSS(colorStyles.cssText.replace(':host', ':root'));

/**
 * Styles for the page itself: the base font, and all the text that lives in light DOM (titles,
 * rich text, sections and items) so search engines and link previews can read it.
 * These are inlined into the <head> of every page at build time.
 */
export const documentStyles = css`
  ${rootColorStyles}

  /*=== BASE ===*/

  html, body {
    margin: 0;
    padding: 0;
    font-family: 'Public Sans', sans-serif;
    background-color: white;

    font-size: 16px;
  }
  @media(min-width: 700px) {
    html, body { font-size: 18px; }
  }
  @media(min-width: 1000px) {
    html, body { font-size: 20px; }
  }

  home-view, page-view {
    display: block;
    width: 100vw;
    height: 100dvh;
  }

  /*=== RICH TEXT ===*/

  .rich-text {
    display: block;
    line-height: 150%;
    letter-spacing: 0.15px;
  }
  .rich-text p { margin: 1em 0; }
  .rich-text > :first-child { margin-top: 0; }
  .rich-text > :last-child { margin-bottom: 0; }
  .rich-text img { max-width: 100%; max-height: 50vh; }
  .rich-text :is(h1, h2, h3, h4, h5, h6) { margin: 1em 0; font-family: inherit; color: inherit; }
  .rich-text h1 { font-size: 1.3em; font-weight: 600; }
  .rich-text h2 { font-size: 1.2em; font-weight: 500; }
  .rich-text h3 { font-size: 1.1em; font-weight: 500; }
  .rich-text h4 { font-size: 1.1em; font-weight: 400; }
  .rich-text h5 { font-size: 1em; font-weight: 500; }
  .rich-text h6 { font-size: 0.9em; font-weight: 600; }
  .rich-text blockquote {
    margin-inline-start: 0;
    margin-inline-end: 0;
    padding: 0.2em 1em;
    border-left: 3px solid rgba(0, 0, 0, 0.12);
  }
  .rich-text blockquote > p { margin: 0.5em 0; }
  .rich-text li > p { margin: 0.5em 0; }
  .rich-text table { border-collapse: collapse; }
  .rich-text :is(th, td) { padding: 0.3em 0.6em; border: 1px solid var(--gray-3); }
  .rich-text a {
    font-weight: normal;
    text-decoration: underline;
    transition: all 0.3s;
  }
  .rich-text a, .rich-text a:visited { color: inherit; }
  .rich-text a:hover, .rich-text a:focus { color: inherit; }

  /*=== HOME: TITLE ===*/

  home-view > h1 {
    font-family: 'Playfair Display', serif;
  }

  /*=== HOME: INTERNAL LINK LIST ===*/

  home-view #link-list {
    list-style: none;
    padding: 0;
    margin: 0;

    max-width: 40rem;
  }
  home-view #link-list > li {
    display: inline-block;
    color: var(--gray-5);
    font-weight: 200;
    line-height: 1.5em;
  }
  home-view #link-list > li > a {
    display: inline-block;
    color: var(--gray-5);
    text-decoration: none;
    border-bottom: 0.5px solid var(--gray-5-70);
    line-height: 85%;
    text-shadow:
      1px 1px white,
      1px -1px white,
      -1px 1px white,
      -1px -1px white;
    transition: all 0.2s;
  }
  home-view #link-list > li > a:hover, home-view #link-list > li > a:focus {
    border-bottom-color: var(--gray-5);
    border-bottom-width: 1px;
    color: var(--gray-7);
  }
  home-view #link-list > li > .comma {
    margin-left: -0.2em;
  }
  home-view #link-list > li:last-of-type > .comma {
    display: none;
  }

  /*=== PAGE: TITLE AND SUMMARY ===*/

  page-view > hgroup p {
    margin: 0;
    font-family: 'Playfair Display', serif;
    font-size: 1rem;
    font-weight: normal;
    color: var(--page-color-main);
  }
  page-view > hgroup h1 {
    margin: 0;
    font-family: 'Playfair Display', serif;
    font-size: 2.25rem;
    font-weight: 900;
    color: var(--page-color-main);
  }
  page-view > [slot="summary"] {
    background: rgba(255, 255, 255, 0.75);
  }

  /*=== PAGE: SECTIONS ===*/

  page-view > h2 {
    flex: 1 1 100%;
    margin: 30px 12px;
    font-family: 'Public Sans', sans-serif;
    font-size: 1.13rem;
    font-weight: 300;
    color: var(--page-color-main);
  }
  page-view[item-format="text"] > h2 {
    margin: 30px 0;
  }
  page-view:not([item-format="text"]) > h2:first-of-type {
    margin-top: 12px;
  }
  page-view > h2 a, page-view > h2 a:visited {
    position: relative;
    top: 0.18em;
    font-size: 1.1em;
    margin-left: 6px;
    color: var(--page-color-light);
  }
  page-view > .section-summary {
    flex: 1 1 100%;
    margin: -12px 12px 30px 12px;
    font-size: 1rem;
    color: var(--page-color-main);
    font-weight: 200;
    font-style: italic;
    opacity: 0.7;
  }
  page-view a, page-view a:visited {
    color: var(--gray-7);
    transition: color 0.3s;
  }
  page-view a:focus, page-view a:hover {
    color: var(--gray-9);
  }

  /*=== PAGE: NOT FOUND ===*/

  page-view > p {
    margin: 1em 0;
  }
  page-view > .doodle-wrapper {
    display: block;
    width: calc(100% - 24px);
    height: 20rem;
    border: 2px solid var(--gray-3);
    border-radius: 23px;
    overflow: hidden;
    margin-top: 36px;
  }

  /*=== ITEMS ===*/

  content-item > [slot="overline"] {
    display: block;
    font-size: 0.7em;
    line-height: 130%;
    margin: 0 0 12px;
    font-weight: 400;
  }
  content-item > [slot="title"] {
    display: block;
    font-size: 1.2em;
    line-height: 120%;
    font-weight: 500;
    margin: 0 0 12px;
  }
  content-item > [slot="title"] a,
  content-item > [slot="subtitle"] a {
    text-decoration: none;
    color: var(--gray-7);
    transition: all 0.3s;
  }
  content-item > [slot="title"] a:visited,
  content-item > [slot="subtitle"] a:visited {
    color: var(--gray-6);
  }
  content-item > [slot="title"] a:focus, content-item > [slot="title"] a:hover,
  content-item > [slot="subtitle"] a:focus, content-item > [slot="subtitle"] a:hover {
    color: var(--gray-9);
    text-decoration: underline;
  }
  content-item > [slot="body"] {
    letter-spacing: 0.5px;
  }
  content-item > [slot="icon"] {
    display: block;
    max-width: 100%;
    border-radius: 9px;
  }
  content-item > [slot="image"] {
    display: block;
    width: 100%;
  }

  /* Card hero */
  content-item[format="card-hero"] > [slot="title"] {
    font-size: 1rem;
    line-height: 130%;
    margin: 0;
  }
  content-item[format="card-hero"] > [slot="subtitle"] {
    font-size: 0.875rem;
    line-height: 130%;
    margin: 2px 0 0 0;
    font-weight: 200;
  }

  /* Image */
  content-item[format="image"] > [slot="title"] {
    font-size: 1rem;
    line-height: 130%;
    margin: 0;
    color: white;
    text-shadow: 1px 1px 3px rgba(0, 0, 0, 0.6);
  }
  content-item[format="image"] > [slot="body"] p {
    margin: 0;
  }

  /*=== ITEMS: IMAGE DIALOG ===*/

  content-item > figure > img {
    display: block;
    width: calc(100% - 6rem);
    height: calc(100% - 6rem);
    object-fit: contain;
  }
  content-item > figure > figcaption {
    position: absolute;
    display: block;
    left: 3rem;
    bottom: 2.5rem;
    max-width: 80vw;
    max-height: 4em;
    padding: 0.3rem 1.2rem 0.3rem 0rem;
    overflow: hidden;
    transition: all 1s;
    color: white;
  }
  content-item > figure > figcaption:hover,
  content-item > figure > figcaption:focus {
    max-height: 20em;
  }
  content-item > figure > figcaption .expand-label {
    display: flex;
    align-items: center;
    font-size: 0.9em;
    line-height: 100%;
    margin-bottom: 0.5rem;
    color: rgba(255, 255, 255, 0.6);
    transform: scale(1);
    transform-origin: left;
    transition: all 0.5s;
  }
  content-item > figure > figcaption:hover .expand-label,
  content-item > figure > figcaption:focus .expand-label {
    transform: scale(0);
  }
  content-item > figure > figcaption .expand-label ion-icon {
    margin-right: 6px;
  }
  content-item > figure > figcaption .caption-text {
    display: inline;
    line-height: 180%;
    padding: 0.6rem;
    background: var(--gray-8);
    opacity: 0.82;
    box-decoration-break: clone;
    -webkit-box-decoration-break: clone;
  }
  content-item > figure > figcaption:hover .caption-text,
  content-item > figure > figcaption:focus .caption-text {
    opacity: 1.0;
  }
`;
