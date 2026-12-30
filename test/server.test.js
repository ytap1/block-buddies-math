import test from 'node:test';
import assert from 'node:assert/strict';
import { handleRequest } from '../server.js';

async function invokeRequest(method, url) {
  let statusCode = 200;
  let headers = {};
  const chunks = [];

  const req = { method, url };
  const res = {
    writeHead(code, hdrs = {}) {
      statusCode = code;
      headers = Object.fromEntries(
        Object.entries(hdrs).map(([k, v]) => [k.toLowerCase(), v])
      );
    },
    end(payload) {
      if (payload) {
        chunks.push(Buffer.isBuffer(payload) ? payload : Buffer.from(String(payload)));
      }
    }
  };

  await handleRequest(req, res);
  const body = Buffer.concat(chunks).toString('utf8');
  return { statusCode, headers, body };
}

test('server serves index.html, static assets, security headers, and blocks traversal', async () => {
  const healthRes = await invokeRequest('GET', '/healthz');
  assert.equal(healthRes.statusCode, 200);
  assert.equal(JSON.parse(healthRes.body).status, 'ok');
  assert.ok(healthRes.headers['content-security-policy']?.includes("default-src 'self'"));
  assert.ok(healthRes.headers['content-security-policy']?.includes("connect-src 'self'"));

  const indexRes = await invokeRequest('GET', '/');
  assert.equal(indexRes.statusCode, 200);
  assert.match(indexRes.headers['content-type'] || '', /text\/html/);
  assert.match(indexRes.body, /Block Buddies/);

  const logicRes = await invokeRequest('GET', '/game-logic.js');
  assert.equal(logicRes.statusCode, 200);
  assert.match(logicRes.headers['content-type'] || '', /application\/javascript/);

  // URL-normalized '../' stays confined to public/ (404, never leaks root package.json)
  const normalizedDotDotRes = await invokeRequest('GET', '/%2e%2e/package.json');
  assert.equal(normalizedDotDotRes.statusCode, 404);

  // Encoded slash traversal '../' is blocked by path-boundary check with 403
  const traversalRes = await invokeRequest('GET', '/..%2fpackage.json');
  assert.equal(traversalRes.statusCode, 403);

  const missingRes = await invokeRequest('GET', '/does-not-exist.js');
  assert.equal(missingRes.statusCode, 404);

  const postRes = await invokeRequest('POST', '/');
  assert.equal(postRes.statusCode, 405);
});
