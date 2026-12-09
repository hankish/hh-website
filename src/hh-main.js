// The browser entry point. Every page is rendered on the server with declarative shadow DOM;
// this loads the components so they hydrate it and become interactive.

// This must come before anything that loads lit
import '@lit-labs/ssr-client/lit-element-hydrate-support.js';

import './components/home-view/home-view.js';
import './components/page-view/page-view.js';
import './components/content-item/content-item.js';

// css-doodle is large, so it loads on its own and only where a doodle is drawn: hh-doodle loads
// it for the page headers, and this loads it for doodles in the page itself (the 404 page).
if (document.querySelector('css-doodle')) import('css-doodle');
