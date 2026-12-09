import litPlugin from '@lit-labs/eleventy-plugin-lit';
import * as esbuild from 'esbuild';

import { documentStyles } from './src/styles/document-styles.js';

// The components that are rendered on the server. Each one imports the ones it draws.
const componentModules = [
  './src/components/home-view/home-view.js',
  './src/components/page-view/page-view.js',
  './src/components/content-item/content-item.js',
];

export default function(eleventyConfig) {
  /*=== SERVER RENDERING ===*/

  eleventyConfig.addPlugin(litPlugin, { mode: 'worker', componentModules });

  /*=== TEMPLATES ===*/

  // Drop the blank lines left by block tags, so the HTML stays readable
  eleventyConfig.setNunjucksEnvironmentOptions({ trimBlocks: true, lstripBlocks: true });

  /*=== PAGE STYLES AND SCRIPTS ===*/

  eleventyConfig.addGlobalData('documentStyles', documentStyles.cssText);

  // The browser bundle that hydrates the components
  eleventyConfig.on('eleventy.before', async () => {
    await esbuild.build({
      entryPoints: ['src/hh-main.js'],
      outdir: '_site/js',
      chunkNames: 'chunks/[name]-[hash]',
      bundle: true,
      splitting: true,
      format: 'esm',
      target: 'es2022',
      minify: true,
      sourcemap: true,
    });
  });

  eleventyConfig.addWatchTarget('./src/components/');
  eleventyConfig.addWatchTarget('./src/styles/');
  eleventyConfig.addWatchTarget('./content/');

  /*=== STATIC FILES ===*/

  eleventyConfig.addPassthroughCopy({ 'src/static': '/' });

  return {
    dir: {
      input: 'src',
      output: '_site',
      includes: '_includes',
      data: '_data',
    },
    templateFormats: ['njk'],
    htmlTemplateEngine: 'njk',
  };
}
