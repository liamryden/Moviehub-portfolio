import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createLiveServer } from './live.mjs';

async function setup(t, handler, token = '') {
  const server = createLiveServer({
    FIREBASE_WEB_API_KEY: 'test', FIREBASE_PROJECT_ID: 'test',
    FIREBASE_AUTH_DOMAIN: 'test.invalid', FIREBASE_APP_ID: 'test',
    TMDB_READ_TOKEN: token,
  }, handler);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  return (path, opts) => fetch('http://127.0.0.1:' + server.address().port + path, opts);
}

test('empty configuration stops startup', () => {
  assert.throws(() => createLiveServer({}), /Missing Firebase/);
});

test('only the four Firebase web fields reach the browser', async t => {
  const get = await setup(t, undefined, 'sentinel');
  assert.deepEqual(Object.keys(await (await get('/api/config')).json()).sort(),
    ['apiKey','appId','authDomain','projectId']);
  assert.equal((await get('/.env')).status, 404);
  assert.equal((await get('/api/config', {headers:{origin:'https://example.invalid'}})).status,403);
});

test('rejects empty queries and disables search without a token', async t => {
  const get = await setup(t);
  assert.equal((await get('/api/movies?q=')).status,400);
  assert.equal((await get('/api/movies?q=moon')).status,503);
});

test('keeps bearer authorization on the upstream request and filters the response', async t => {
  const get = await setup(t, async (url, opts) => {
    assert.equal(url.searchParams.get('query'), 'A & B');
    assert.equal(url.searchParams.has('api_key'), false);
    assert.equal(opts.headers.Authorization, 'Bearer sentinel');
    return Response.json({ results: [{ title: 'Moon', unrelated: 'omit' }] });
  }, 'sentinel');
  assert.deepEqual(await (await get('/api/movies?q=A%20%26%20B')).json(),{results:[{title:'Moon'}]});
});

test('upstream diagnostics stay private', async t => {
  const get = await setup(t, async () => { throw Error('internal'); }, 'sentinel');
  const response = await get('/api/movies?q=test');
  assert.equal(response.status,502);
  assert.deepEqual(await response.json(), {});
});
