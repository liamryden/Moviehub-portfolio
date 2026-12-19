import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const root = new URL('../dist/live/browser/', import.meta.url);

export function createLiveServer(env, request = fetch) {
  const config = {
    apiKey: env.FIREBASE_WEB_API_KEY,
    authDomain: env.FIREBASE_AUTH_DOMAIN,
    projectId: env.FIREBASE_PROJECT_ID,
    appId: env.FIREBASE_APP_ID,
  };
  if (Object.values(config).some(value => !value?.trim())) {
    throw new Error('Missing Firebase settings. Copy .env.example to .env and configure a separate project.');
  }

  return createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Frame-Options', 'DENY');
    const reply = (code, data) => {
      res.writeHead(code, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(data));
    };
    const host = '127.0.0.1:' + req.socket.localPort;
    if (req.headers.host !== host || (req.headers.origin && req.headers.origin !== 'http://' + host)
        || req.headers['sec-fetch-site'] === 'cross-site') return reply(403, {});
    if (req.method !== 'GET') return reply(405, {});
    try {
      const url = new URL(req.url, 'http://' + host);
      if (url.pathname === '/api/config') return reply(200, config);
      if (url.pathname === '/api/movies') {
        const q = url.searchParams.get('q')?.trim();
        if (!q || q.length > 120) return reply(400, {});
        if (!env.TMDB_READ_TOKEN?.trim()) return reply(503, {});
        const upstream = new URL('https://api.themoviedb.org/3/search/movie');
        upstream.search = new URLSearchParams({ query: q, language: 'en-US', include_adult: 'false' });
        const response = await request(upstream, {
          headers: { Authorization: 'Bearer ' + env.TMDB_READ_TOKEN },
          redirect: 'error',
          signal: AbortSignal.timeout(8000),
        });
        if (!response.ok) return reply(502, {});
        const { results } = await response.json();
        return reply(200, { results: results.map(({ id, title, release_date, genre_ids, poster_path }) =>
          ({ id, title, release_date, genre_ids, poster_path })) });
      }
      const file = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
      const type = file === 'index.html' ? 'text/html' :
        /^main-[\w-]+\.js$/.test(file) ? 'text/javascript' :
        /^styles-[\w-]+\.css$/.test(file) ? 'text/css' : null;
      if (!type) return reply(404, {});
      const bytes = await readFile(new URL(file, root));
      res.writeHead(200, { 'Content-Type': type + '; charset=utf-8' });
      res.end(bytes);
    } catch {
      reply(502, {});
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  createLiveServer(process.env).listen(4300, '127.0.0.1', () =>
    console.log('MovieHub Live · http://127.0.0.1:4300'));
}
