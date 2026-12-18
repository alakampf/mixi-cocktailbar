// Hilfswerkzeug für die Entwicklung: rendert eine React-Komponente (default export) als PNG.
// Aufruf: node scripts/render.mjs <eintrag.tsx> <ziel.png> [breite] [skalierung]
import { build } from 'esbuild';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { pathToFileURL } from 'node:url';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const [entry, out, width = '1200', scale = '1'] = process.argv.slice(2);
const dir = mkdtempSync(join(tmpdir(), 'mixi-render-'));
const bundle = join(dir, 'bundle.mjs');
await build({
  entryPoints: [resolve(entry)],
  bundle: true,
  format: 'esm',
  platform: 'node',
  jsx: 'automatic',
  outfile: bundle,
  external: ['react', 'react-dom', 'react/jsx-runtime', 'react-dom/server'],
  absWorkingDir: process.cwd(),
  nodePaths: [resolve('node_modules')],
  logLevel: 'error',
});
// Bundle neben node_modules ablegen, damit react gefunden wird
const local = resolve(`node_modules/.mixi-render-${process.pid}.mjs`);
writeFileSync(local, (await import('node:fs')).readFileSync(bundle));
const mod = await import(pathToFileURL(local).href + '?t=' + Date.now());
const { renderToStaticMarkup } = await import('react-dom/server');
const { createElement } = await import('react');
const html = `<!doctype html><html><body style="margin:0;background:#FFF4DC;font-family:sans-serif;color:#1D2B5F">${renderToStaticMarkup(createElement(mod.default))}</body></html>`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: Number(width), height: 800 }, deviceScaleFactor: Number(scale) });
await page.setContent(html);
await page.screenshot({ path: out, fullPage: true });
await browser.close();
(await import('node:fs')).rmSync(local, { force: true });
console.log('gerendert:', out);
