// Erzeugt die App-Symbole in public/ aus der Mixi-Illustration.
// Aufruf: node scripts/icons.mjs
import { build } from 'esbuild';
import { createRequire } from 'node:module';
import { readFileSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');

const local = resolve(`node_modules/.mixi-icons-${process.pid}.mjs`);
await build({
  entryPoints: [resolve('scripts/icon-entry.tsx')],
  bundle: true,
  format: 'esm',
  platform: 'node',
  jsx: 'automatic',
  outfile: local,
  external: ['react', 'react-dom', 'react/jsx-runtime', 'react-dom/server'],
  logLevel: 'error',
});
const mod = await import(pathToFileURL(local).href);
const { renderToStaticMarkup } = await import('react-dom/server');
const { createElement } = await import('react');
mkdirSync('public/icons', { recursive: true });

const browser = await chromium.launch();
async function shot(file, size, props, transparent) {
  const page = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
  await page.setContent(`<!doctype html><html><body style="margin:0;background:transparent">${renderToStaticMarkup(createElement(mod.Icon, props))}</body></html>`);
  await page.screenshot({ path: file, omitBackground: transparent });
  await page.close();
  console.log('erzeugt:', file);
}
await shot('public/icons/icon-192.png', 192, {}, true);
await shot('public/icons/icon-512.png', 512, {}, true);
await shot('public/icons/icon-maskable-512.png', 512, { maskable: true }, false);
await shot('public/icons/apple-touch-icon.png', 180, { round: false }, false);
await shot('public/icons/favicon-64.png', 64, {}, true);
await browser.close();
rmSync(local, { force: true });

// Favicon als SVG mit eingebettetem Bild (überall gleich dargestellt)
const b64 = readFileSync('public/icons/favicon-64.png').toString('base64');
writeFileSync('public/favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><image width="64" height="64" href="data:image/png;base64,${b64}"/></svg>\n`);
rmSync('public/icons/favicon-64.png');
console.log('erzeugt: public/favicon.svg');
