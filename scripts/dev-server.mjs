/**
 * Zero dependency development server.
 *
 * Serves the repository as a static site, with the same behaviour as GitHub
 * Pages: index.html for directory requests and 404.html for unknown paths.
 *
 *   npm run dev          -> http://localhost:5173
 *   PORT=8080 npm run dev
 */
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const PORT = Number(process.env.PORT || 5173);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.ico': 'image/x-icon'
};

async function resolveTarget(urlPath) {
  const clean = decodeURIComponent(urlPath.split('?')[0].split('#')[0]);
  const safe = normalize(clean).replace(/^(\.\.[/\\])+/, '');
  const candidate = join(ROOT, safe);

  if (!candidate.startsWith(ROOT.replace(/[/\\]$/, '') + sep) && candidate !== ROOT.replace(/[/\\]$/, '')) {
    return { status: 403, file: null };
  }

  try {
    const info = await stat(candidate);
    if (info.isDirectory()) {
      const index = join(candidate, 'index.html');
      await stat(index);
      return { status: 200, file: index };
    }
    return { status: 200, file: candidate };
  } catch {
    return { status: 404, file: join(ROOT, '404.html') };
  }
}

const server = createServer(async (req, res) => {
  const { status, file } = await resolveTarget(req.url || '/');

  if (!file) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  try {
    const body = await readFile(file);
    res.writeHead(status, {
      'Content-Type': MIME[extname(file).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff'
    });
    res.end(body);
  } catch {
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Internal server error');
  }
});

server.listen(PORT, () => {
  console.log(`Serving ${ROOT}`);
  console.log(`Local: http://localhost:${PORT}/`);
});
