import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const STATIC_DIR = path.resolve(__dirname, 'halden-studio');
const STATIC_DIR_REAL = fs.realpathSync(STATIC_DIR);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

const COMPRESSIBLE_EXTS = new Set([
  '.html',
  '.css',
  '.js',
  '.mjs',
  '.json',
  '.webmanifest',
  '.xml',
  '.svg',
  '.txt',
]);

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
  'Content-Security-Policy': [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: https://images.unsplash.com",
    "connect-src 'self'",
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; '),
};

function isInsideStaticDir(candidate) {
  try {
    const resolved = fs.realpathSync(candidate);
    return resolved.startsWith(STATIC_DIR_REAL + path.sep);
  } catch {
    return false;
  }
}

function resolveFile(urlPath) {
  let decoded;
  try {
    decoded = decodeURIComponent(urlPath);
  } catch {
    return null;
  }

  // Block null bytes, backslashes, and hidden dotfiles (e.g. .env, .git)
  if (decoded.includes('\0') || decoded.includes('\\')) {
    return null;
  }

  const segments = decoded.split('/').filter(Boolean);
  if (segments.some((seg) => seg.startsWith('.') || seg === '..')) {
    return null;
  }

  const relative = segments.length === 0 ? 'index.html' : segments.join('/');
  const candidate = path.resolve(STATIC_DIR, relative);

  if (!candidate.startsWith(STATIC_DIR + path.sep)) {
    return null;
  }

  if (fs.existsSync(candidate) && fs.statSync(candidate).isFile() && isInsideStaticDir(candidate)) {
    return candidate;
  }

  if (!path.extname(candidate)) {
    const withHtml = `${candidate}.html`;
    if (
      withHtml.startsWith(STATIC_DIR + path.sep) &&
      fs.existsSync(withHtml) &&
      fs.statSync(withHtml).isFile() &&
      isInsideStaticDir(withHtml)
    ) {
      return withHtml;
    }
    return path.join(STATIC_DIR_REAL, 'index.html');
  }

  return null;
}

const MAX_CACHE_ENTRIES = 64;
const MAX_CACHE_FILE_BYTES = 1024 * 1024; // 1 MB cap per cached file
const responseCache = new Map();

function getCachedPayload(filePath, stat, encoding) {
  const key = `${filePath}|${stat.mtimeMs}|${encoding || 'raw'}`;
  const hit = responseCache.get(key);
  if (hit) {
    // Refresh insertion order for simple LRU behavior
    responseCache.delete(key);
    responseCache.set(key, hit);
    return hit;
  }

  const raw = fs.readFileSync(filePath);
  let buffer = raw;
  if (encoding === 'br') {
    buffer = zlib.brotliCompressSync(raw, {
      params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 },
    });
  } else if (encoding === 'gzip') {
    buffer = zlib.gzipSync(raw, { level: 6 });
  }

  if (responseCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = responseCache.keys().next().value;
    if (oldestKey !== undefined) responseCache.delete(oldestKey);
  }
  responseCache.set(key, buffer);
  return buffer;
}

const server = http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, {
      ...SECURITY_HEADERS,
      'Content-Type': 'text/plain; charset=utf-8',
      Allow: 'GET, HEAD',
    });
    res.end('Method Not Allowed');
    return;
  }

  const url = new URL(req.url || '/', `http://${HOST}:${PORT}`);
  const filePath = resolveFile(url.pathname);

  if (!filePath) {
    res.writeHead(404, {
      ...SECURITY_HEADERS,
      'Content-Type': 'text/plain; charset=utf-8',
    });
    res.end('Not Found');
    return;
  }

  let stat;
  try {
    stat = fs.statSync(filePath);
  } catch {
    res.writeHead(404, {
      ...SECURITY_HEADERS,
      'Content-Type': 'text/plain; charset=utf-8',
    });
    res.end('Not Found');
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  const cacheControl =
    ext === '.html' ||
    ext === '.css' ||
    ext === '.js' ||
    ext === '.mjs' ||
    ext === '.xml' ||
    ext === '.txt' ||
    ext === '.webmanifest'
      ? 'no-cache'
      : 'public, max-age=3600';

  const etag = `W/"${stat.size}-${Math.trunc(stat.mtimeMs).toString(16)}"`;
  if (req.headers['if-none-match'] === etag) {
    res.writeHead(304, {
      ...SECURITY_HEADERS,
      ETag: etag,
      'Cache-Control': cacheControl,
      Vary: 'Accept-Encoding',
    });
    res.end();
    return;
  }

  const headers = {
    ...SECURITY_HEADERS,
    'Content-Type': contentType,
    'Cache-Control': cacheControl,
    ETag: etag,
    Vary: 'Accept-Encoding',
  };

  const acceptEncoding = String(req.headers['accept-encoding'] || '');
  const canCompress = COMPRESSIBLE_EXTS.has(ext) && stat.size > 512;

  let encoding = null;
  if (canCompress && /\bbr\b/.test(acceptEncoding)) {
    encoding = 'br';
    headers['Content-Encoding'] = 'br';
  } else if (canCompress && /\bgzip\b/.test(acceptEncoding)) {
    encoding = 'gzip';
    headers['Content-Encoding'] = 'gzip';
  }

  if (stat.size <= MAX_CACHE_FILE_BYTES) {
    try {
      const payload = getCachedPayload(filePath, stat, encoding);
      headers['Content-Length'] = payload.length;
      res.writeHead(200, headers);
      res.end(req.method === 'HEAD' ? undefined : payload);
      return;
    } catch {
      res.writeHead(500, {
        ...SECURITY_HEADERS,
        'Content-Type': 'text/plain; charset=utf-8',
      });
      res.end('Internal Server Error');
      return;
    }
  }

  res.writeHead(200, headers);
  if (req.method === 'HEAD') {
    res.end();
    return;
  }

  const stream = fs.createReadStream(filePath);
  stream.on('error', () => {
    if (!res.headersSent) {
      res.writeHead(500, {
        ...SECURITY_HEADERS,
        'Content-Type': 'text/plain; charset=utf-8',
      });
    }
    res.end('Internal Server Error');
  });

  if (encoding === 'br') {
    stream.pipe(zlib.createBrotliCompress()).pipe(res);
  } else if (encoding === 'gzip') {
    stream.pipe(zlib.createGzip()).pipe(res);
  } else {
    stream.pipe(res);
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Halden Studio server listening on http://${HOST}:${PORT}`);
});
