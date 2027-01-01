import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Plugin } from 'vite';
import { renderLegalPages, renderSitemap } from './render';

/** The editor's typefaces at fixed addresses, as the static pages can't use the bundle's hashed ones. */
const fonts: Record<string, string> = {
  'fonts/instrument-sans.woff2': '@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-normal.woff2',
  'fonts/golos-text-cyrillic.woff2': '@fontsource-variable/golos-text/files/golos-text-cyrillic-wght-normal.woff2',
};
const readFont = (file: string) => readFileSync(join(import.meta.dirname, '../node_modules', file));

/**
 * Serves the static legal pages (/imprint/, /privacy/, /versions/ and their /<lang>/ pages) in the
 * dev server and writes them into dist/ as <page>/<lang>/index.html at build time, with sitemap.xml.
 */
export function legalPages(): Plugin {
  return {
    name: 'storyframe-legal-pages',

    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = (req.url ?? '').split(/[?#]/)[0];
        const font = fonts[path.slice(1)];
        if (font) {
          res.setHeader('Content-Type', 'font/woff2');
          return void res.end(readFont(font));
        }
        const match = path.match(/^\/(imprint|privacy|versions)(\/[a-z]{2}(?:-[a-z]{2})?)?\/?$/);
        if (!match) return next();
        // Rendered on every request, so edits to the content show up on reload.
        const html = renderLegalPages()[`${match[1]}${match[2] ?? ''}/index.html`];
        if (!html) return next();
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.end(html);
      });
    },

    generateBundle() {
      for (const [fileName, source] of Object.entries(renderLegalPages())) {
        this.emitFile({ type: 'asset', fileName, source });
      }
      for (const [fileName, file] of Object.entries(fonts)) {
        this.emitFile({ type: 'asset', fileName, source: readFont(file) });
      }
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: renderSitemap() });
    },
  };
}
