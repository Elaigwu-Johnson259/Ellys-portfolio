/**
 * Static checks for the portfolio.
 *
 * These run with no dependencies and no browser, so they work on any machine
 * with Node 18 or newer:
 *
 *   npm test
 *
 * They cover the failures that actually break a deployed static site:
 * references to missing files, dead in-page anchors, missing alt text,
 * missing SEO metadata, broken JSON-LD, stray credentials and a sitemap that
 * points at the wrong host.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access, stat } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const BASE_URL = 'https://elaigwu-johnson259.github.io/Ellys-portfolio/';

const read = (path) => readFile(join(ROOT, path), 'utf8');
const stripComments = (html) => html.replace(/<!--[\s\S]*?-->/g, '');

async function exists(path) {
  try {
    await access(join(ROOT, path));
    return true;
  } catch {
    return false;
  }
}

const PAGES = ['index.html', '404.html'];

test('required files are present', async () => {
  const required = [
    'index.html',
    '404.html',
    'robots.txt',
    'sitemap.xml',
    'package.json',
    'README.md',
    'assets/css/styles.css',
    'assets/js/main.js',
    'assets/img/favicon.svg',
    'assets/img/og.png',
    'assets/fonts/inter.woff2',
    'assets/fonts/space-grotesk.woff2',
    'assets/fonts/instrument-serif-italic.woff2'
  ];
  for (const file of required) {
    assert.equal(await exists(file), true, `missing required file: ${file}`);
  }
});

test('every local reference resolves to a real file', async () => {
  for (const page of PAGES) {
    const html = stripComments(await read(page));
    const refs = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
    for (const ref of refs) {
      if (/^(https?:)?\/\//.test(ref) || /^(#|mailto:|tel:|data:)/.test(ref)) continue;
      const path = ref.replace(/^\//, '').split('?')[0].split('#')[0];
      if (!path) continue;
      // absolute paths are only valid when they include the project base path
      if (ref.startsWith('/')) {
        assert.ok(
          ref.startsWith('/Ellys-portfolio/'),
          `${page}: root absolute reference "${ref}" will 404 on the project Pages URL`
        );
        assert.equal(
          await exists(path.replace(/^Ellys-portfolio\//, '')),
          true,
          `${page}: missing file for "${ref}"`
        );
        continue;
      }
      assert.equal(await exists(path), true, `${page}: missing file for "${ref}"`);
    }
  }
});

test('every in-page anchor has a matching id', async () => {
  for (const page of PAGES) {
    const html = stripComments(await read(page));
    const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
    const anchors = [...html.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]);
    for (const anchor of anchors) {
      assert.equal(ids.has(anchor), true, `${page}: href="#${anchor}" has no matching id`);
    }
  }
});

test('images carry alt text', async () => {
  for (const page of PAGES) {
    const html = stripComments(await read(page));
    const images = [...html.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
    for (const img of images) {
      assert.match(img, /\salt="[^"]+"/, `${page}: image without alt text: ${img.slice(0, 80)}`);
    }
  }
});

test('index.html has the SEO and accessibility essentials', async () => {
  const html = await read('index.html');
  assert.match(html, /<html lang="en">/, 'html element needs lang="en"');
  assert.match(html, /<meta name="viewport"/, 'missing viewport meta');
  assert.match(html, /<title>[^<]{10,}<\/title>/, 'missing or too short title');
  assert.match(html, /<meta name="description" content="[^"]{50,}"/, 'missing meta description');
  assert.match(html, new RegExp(`<link rel="canonical" href="${BASE_URL}"`), 'canonical URL is wrong');
  assert.match(html, /<meta property="og:title"/, 'missing og:title');
  assert.match(html, /<meta property="og:image"/, 'missing og:image');
  assert.match(html, /<meta name="twitter:card"/, 'missing twitter card');

  const h1s = [...html.matchAll(/<h1\b/g)];
  assert.equal(h1s.length, 1, 'page should have exactly one h1');
});

test('structured data is valid JSON', async () => {
  const html = await read('index.html');
  const match = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(match, 'missing JSON-LD block');
  const data = JSON.parse(match[1]);
  assert.equal(data['@type'], 'Person');
  assert.equal(data.name, 'Johnson Elaigwu Peter');
  assert.ok(data.url.startsWith(BASE_URL), 'JSON-LD url should point at the live site');
});

test('sitemap and robots point at the live site', async () => {
  const sitemap = await read('sitemap.xml');
  const robots = await read('robots.txt');
  assert.ok(sitemap.includes(`<loc>${BASE_URL}</loc>`), 'sitemap loc is wrong');
  assert.ok(robots.includes(`Sitemap: ${BASE_URL}sitemap.xml`), 'robots sitemap is wrong');
});

test('the site is self-contained', async () => {
  const css = await read('assets/css/styles.css');
  assert.equal(/@import\s+url\(\s*['"]?https?:/.test(css), false, 'CSS pulls a remote stylesheet');
  const html = await read('index.html');
  const remote = [...html.matchAll(/(?:href|src)="(https?:\/\/[^"]+)"/g)]
    .map((m) => m[1])
    .filter((url) => !url.includes('elaigwu-johnson259.github.io'));
  for (const url of remote) {
    assert.ok(
      /^https:\/\/github\.com\//.test(url) || /^https:\/\/wa\.me\/\d{8,15}/.test(url),
      `unexpected external dependency: ${url}`
    );
  }
});

test('the WhatsApp contact is wired correctly', async () => {
  const html = await read('index.html');
  const links = [...html.matchAll(/href="(https:\/\/wa\.me\/[^"]+)"/g)].map((m) => m[1]);
  assert.equal(links.length, 3, 'WhatsApp should appear in the hero, contact section and footer');
  for (const link of links) {
    assert.match(link, /^https:\/\/wa\.me\/2348141832100\?text=/, 'wrong number or missing prefilled message');
    const text = decodeURIComponent(link.split('?text=')[1]);
    assert.equal(
      text,
      'Hello Johnson, I visited your portfolio and would like to discuss an opportunity with you.',
      'prefilled message does not match'
    );
  }
  const anchors = [...html.matchAll(/<a[^>]*href="https:\/\/wa\.me\/[^"]*"[^>]*>/g)].map((m) => m[0]);
  for (const a of anchors) {
    assert.match(a, /target="_blank"/, 'WhatsApp link should open without leaving the site');
    assert.match(a, /rel="noopener noreferrer"/, 'WhatsApp link needs rel="noopener noreferrer"');
  }
});

test('each featured project presents three images with working controls', async () => {
  const html = await read('index.html');
  const galleries = [...html.matchAll(/<div class="gallery"[\s\S]*?<\/div>\s*<\/div>/g)].map((m) => m[0]);
  assert.equal(galleries.length, 3, 'expected three project galleries');

  const used = new Set();
  for (const gallery of galleries) {
    const slides = [...gallery.matchAll(/data-slide/g)];
    assert.equal(slides.length, 3, 'each gallery needs three slides');
    assert.equal([...gallery.matchAll(/data-dot="/g)].length, 3, 'each gallery needs three indicators');
    assert.match(gallery, /data-prev/, 'missing previous control');
    assert.match(gallery, /data-next/, 'missing next control');

    const webp = [...gallery.matchAll(/<source srcset="assets\/img\/projects\/([a-z-]+)\.webp" type="image\/webp">/g)].map((m) => m[1]);
    const jpg = [...gallery.matchAll(/<img src="assets\/img\/projects\/([a-z-]+)\.jpg"/g)].map((m) => m[1]);
    assert.equal(webp.length, 3, 'every slide needs a WebP source');
    assert.deepEqual(webp, jpg, 'each slide needs a JPEG fallback matching its WebP');

    for (const name of webp) {
      assert.equal(used.has(name), false, `image used twice: ${name}`);
      used.add(name);
      for (const ext of ['webp', 'jpg']) {
        const file = join(ROOT, 'assets/img/projects', `${name}.${ext}`);
        await access(file);
        const { size } = await stat(file);
        assert.ok(size > 8000, `image looks empty: ${name}.${ext}`);
      }
    }
  }
  assert.equal(used.size, 9, 'expected nine distinct project images');

  const alts = [...html.matchAll(/<img src="assets\/img\/projects\/[^"]+" alt="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(alts.length, 9, 'every project image needs alt text');
  assert.equal(new Set(alts).size, 9, 'alt text should describe each image separately');
  for (const alt of alts) assert.ok(alt.length > 40, `alt text too thin: ${alt}`);
});

test('each featured project includes a human-action photograph', async () => {
  const html = await read('index.html');
  const photos = [...html.matchAll(/projects\/([a-z-]+)-photo\.webp/g)].map((m) => m[1]);
  assert.deepEqual([...new Set(photos)].sort(), ['campusaccesscard', 'campusflow', 'elixs']);
  assert.equal(html.split('>Stock photograph<').length - 1, 3, 'each photograph slide needs its credit label');
  const alts = [...html.matchAll(/<img[^>]+src="assets\/img\/projects\/[a-z-]+-photo\.jpg"[^>]+alt="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(alts.length, 3, 'every photograph needs alt text');
  for (const alt of alts) {
    assert.match(alt, /^Stock photograph of a /, 'photograph alt text should say what the person is doing');
    assert.ok(alt.length > 40, 'photograph alt text is too vague');
  }
});

test('the carousel advances every three seconds', async () => {
  const js = await read('assets/js/main.js');
  assert.match(js, /var DWELL = 3000;/, 'the dwell time should be three seconds');
  assert.match(js, /prefers-reduced-motion/, 'reduced motion should still be honoured');
});

test('no credentials or secrets are committed', async () => {
  const patterns = [
    /sk-[A-Za-z0-9]{16,}/,
    /AIza[0-9A-Za-z_-]{30,}/,
    /AQ\.[A-Za-z0-9_-]{20,}/,
    /gh[pousr]_[A-Za-z0-9]{20,}/,
    /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
    /(?:postgres|postgresql|mysql|mongodb(?:\+srv)?):\/\/[^\s"']+:[^\s"']+@/
  ];
  const files = [
    'index.html',
    '404.html',
    'assets/js/main.js',
    'assets/css/styles.css',
    'scripts/dev-server.mjs',
    'sitemap.xml',
    'robots.txt'
  ];
  for (const file of files) {
    const text = await read(file);
    for (const pattern of patterns) {
      assert.equal(pattern.test(text), false, `${file} appears to contain a credential`);
    }
  }
});

test('the published content stays honest', async () => {
  const html = await read('index.html');
  const forbidden = [/\bsenior\b/i, /\bexpert\b/i, /\badvanced proficiency\b/i, /\byears of experience\b/i];
  for (const pattern of forbidden) {
    assert.equal(pattern.test(html), false, `index.html overstates experience: ${pattern}`);
  }
  assert.match(html, /Aspiring AI Engineer/, 'professional title is missing');
  assert.match(html, /johnpet259@gmail\.com/, 'contact email is missing');
  assert.match(html, /github\.com\/Elaigwu-Johnson259/, 'GitHub link is missing');
  // ELIXS is private: it must never link to a repository
  assert.equal(/acadex-school-management/.test(html), false, 'private ELIXS repository name leaked');
});

test('the theme switch is wired for both themes', async () => {
  const html = await read('index.html');
  const css = await read('assets/css/styles.css');
  const js = await read('assets/js/main.js');

  // The control exists, is a real button, and starts with a useful label.
  assert.match(html, /id="themeToggle"/, 'theme toggle button is missing');
  assert.match(html, /<button class="theme-toggle"[^>]*type="button"/, 'theme toggle must be a button');
  assert.match(html, /id="themeToggle"[^>]*aria-label="[^"]+"/, 'theme toggle needs an accessible name');

  // The stored choice is applied before first paint, so the page never flashes
  // the wrong palette. The inline script must come before the stylesheet.
  const scriptAt = html.indexOf("localStorage.getItem('theme')");
  const styleAt = html.indexOf('assets/css/styles.css');
  assert.ok(scriptAt > -1, 'no first-paint theme script in index.html');
  assert.ok(styleAt > -1, 'stylesheet link is missing');
  assert.ok(scriptAt < styleAt, 'the theme script must run before the stylesheet');
  assert.match(html, /prefers-color-scheme: light/, 'device colour preference is not read');

  // Dark stays the default palette and the light one only overrides tokens.
  assert.match(css, /:root \{\n  color-scheme: dark;/, 'dark is not the default palette');
  assert.match(css, /\[data-theme="light"\] \{/, 'no light theme block');

  // Persistence and the live label update.
  assert.match(js, /localStorage\.setItem\(THEME_KEY, next\)/, 'theme choice is not saved');
  assert.match(js, /root\.setAttribute\('data-theme', theme\)/, 'theme is not applied to the document');
  assert.match(js, /Switch to (light|dark) theme/, 'toggle label is not updated');
});

test('both palettes define the same colour tokens', async () => {
  const css = await read('assets/css/styles.css');
  const block = (selector) => {
    const start = css.indexOf(selector);
    assert.ok(start > -1, `${selector} not found`);
    const open = css.indexOf('{', start);
    const close = css.indexOf('\n}', open);
    return css.slice(open, close);
  };
  const names = (text) => new Set([...text.matchAll(/^\s*(--[a-z0-9-]+):/gm)].map((m) => m[1]));

  const dark = names(block(':root {'));
  const light = names(block('[data-theme="light"] {'));

  const required = [
    '--bg', '--bg-soft', '--bg-lift', '--text', '--text-dim', '--muted', '--heading',
    '--line', '--line-strong', '--hairline', '--card', '--nav-bg', '--footer-bg',
    '--contact-item-bg', '--frame-bg', '--frame-border', '--blue', '--blue-soft',
    '--violet', '--violet-soft', '--grad-text', '--orb-a', '--orb-b', '--shadow-primary'
  ];
  for (const token of required) {
    assert.ok(dark.has(token), `dark palette is missing ${token}`);
    assert.ok(light.has(token), `light palette is missing ${token}`);
  }
  for (const token of light) {
    assert.ok(dark.has(token), `light palette defines ${token}, which dark does not have`);
  }
});
