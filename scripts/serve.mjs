import http from 'node:http';
import path from 'node:path';
import { readFile, realpath, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('../', import.meta.url));
const serveDist = process.argv.includes('--dist');
const root = path.resolve(projectRoot, serveDist ? 'dist' : '.');
const port = Number(process.env.PORT || 4173);
const host = '127.0.0.1';

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error('PORT must be an integer between 1 and 65535.');
  process.exit(1);
}

try {
  await stat(path.join(root, 'index.html'));
} catch {
  console.error(serveDist ? 'Build the site first with npm run build.' : 'The site needs an index.html file before it can be served.');
  process.exit(1);
}

const canonicalRoot = await realpath(root);
const mimeTypes = {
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
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8'
};

function isInside(directory, candidate) {
  const relative = path.relative(directory, candidate);
  return relative === '' || (!relative.startsWith(`..${path.sep}`) && relative !== '..' && !path.isAbsolute(relative));
}

function sendError(response, status, message, isHead = false) {
  response.writeHead(status, {
    'Content-Type': 'text/plain; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  });
  response.end(isHead ? undefined : `${message}\n`);
}

const server = http.createServer(async (request, response) => {
  const isHead = request.method === 'HEAD';
  if (request.method !== 'GET' && !isHead) {
    response.setHeader('Allow', 'GET, HEAD');
    sendError(response, 405, 'Method not allowed.');
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent((request.url || '/').split('?')[0]);
  } catch {
    sendError(response, 400, 'Invalid URL.', isHead);
    return;
  }

  const segments = pathname.split('/');
  if (!pathname.startsWith('/') || pathname.includes('\\') || pathname.includes('\0') || segments.some(segment => segment.startsWith('.'))) {
    sendError(response, 403, 'Access denied.', isHead);
    return;
  }

  let requestedPath = path.resolve(root, `.${pathname}`);
  if (!isInside(root, requestedPath)) {
    sendError(response, 403, 'Access denied.', isHead);
    return;
  }

  try {
    let fileStat = await stat(requestedPath);
    if (fileStat.isDirectory()) {
      requestedPath = path.join(requestedPath, 'index.html');
      fileStat = await stat(requestedPath);
    }
    const canonicalPath = await realpath(requestedPath);
    if (!isInside(canonicalRoot, canonicalPath) || !fileStat.isFile()) {
      sendError(response, 403, 'Access denied.', isHead);
      return;
    }

    response.writeHead(200, {
      'Content-Type': mimeTypes[path.extname(requestedPath).toLowerCase()] || 'application/octet-stream',
      'Content-Length': fileStat.size,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff'
    });
    response.end(isHead ? undefined : await readFile(canonicalPath));
  } catch (error) {
    if (!response.headersSent) {
      const missing = error.code === 'ENOENT' || error.code === 'ENOTDIR';
      sendError(response, missing ? 404 : 500, missing ? 'Page not found.' : 'Unable to read this file.', isHead);
    } else {
      response.destroy();
    }
  }
});

server.on('error', error => {
  console.error(error.code === 'EADDRINUSE' ? `Port ${port} is in use. Set PORT to another number or stop the existing server.` : error.message);
  process.exit(1);
});

server.listen(port, host, () => {
  console.log(`Oakwood Theme Park Online: http://localhost:${port}`);
  console.log(`Serving ${serveDist ? 'the dist build' : 'the source files'}. Press Ctrl+C to stop.`);
});

process.on('SIGINT', () => server.close(() => process.exit(0)));
process.on('SIGTERM', () => server.close(() => process.exit(0)));
