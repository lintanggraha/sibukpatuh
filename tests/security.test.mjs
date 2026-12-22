import test from 'node:test';
import assert from 'node:assert/strict';
import { isAllowedOrigin, getRequestOrigin, guardRequest } from '../server/security.js';

test('origin resmi diizinkan, origin asing ditolak', () => {
  assert.equal(isAllowedOrigin('https://sibukpatuh.net'), true);
  assert.equal(isAllowedOrigin('https://www.sibukpatuh.net'), true);
  assert.equal(isAllowedOrigin('https://jahat.example'), false);
  assert.equal(isAllowedOrigin(''), false);
});

test('localhost diizinkan untuk pengembangan', () => {
  assert.equal(isAllowedOrigin('http://localhost:5173'), true);
  assert.equal(isAllowedOrigin('http://127.0.0.1:5173'), true);
});

test('getRequestOrigin membaca header origin lalu referer', () => {
  assert.equal(getRequestOrigin({ headers: { origin: 'https://sibukpatuh.net' } }), 'https://sibukpatuh.net');
  assert.equal(getRequestOrigin({ headers: { referer: 'https://sibukpatuh.net/about' } }), 'https://sibukpatuh.net');
  assert.equal(getRequestOrigin({ headers: {} }), '');
});

function mockRes() {
  return {
    headers: {},
    statusCode: null,
    body: null,
    setHeader(k, v) { this.headers[k] = v; },
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
    end() { return this; },
  };
}

test('guardRequest menolak origin asing dengan 403', () => {
  const res = mockRes();
  const ok = guardRequest({ method: 'GET', headers: { origin: 'https://jahat.example' } }, res);
  assert.equal(ok, false);
  assert.equal(res.statusCode, 403);
});

test('guardRequest menolak method yang tidak diizinkan dengan 405', () => {
  const res = mockRes();
  const ok = guardRequest(
    { method: 'DELETE', headers: { origin: 'https://sibukpatuh.net', 'x-forwarded-for': '203.0.113.9' } },
    res,
    { methods: ['GET'] }
  );
  assert.equal(ok, false);
  assert.equal(res.statusCode, 405);
});

test('guardRequest meloloskan permintaan sah dan memasang header keamanan', () => {
  const res = mockRes();
  const ok = guardRequest(
    { method: 'GET', headers: { origin: 'https://sibukpatuh.net', 'x-forwarded-for': '203.0.113.10' } },
    res
  );
  assert.equal(ok, true);
  assert.equal(res.headers['X-Content-Type-Options'], 'nosniff');
  assert.equal(res.headers['Cache-Control'], 'no-store');
});

test('kuota harian global membatasi endpoint berbayar', async () => {
  const { guardRequest } = await import('../server/security.js');
  const makeRes = () => ({ headers: {}, statusCode: 200, setHeader(k, v) { this.headers[k] = v; }, status(c) { this.statusCode = c; return this; }, json() { return this; }, end() { return this; } });
  const req = () => ({ method: 'GET', headers: { origin: 'https://sibukpatuh.net', 'x-vercel-forwarded-for': `198.51.100.${Math.floor(Math.random() * 200) + 1}` }, socket: {} });
  assert.equal(guardRequest(req(), makeRes(), { methods: ['GET'], dailyQuota: 2, quotaKey: 'test-quota' }), true);
  assert.equal(guardRequest(req(), makeRes(), { methods: ['GET'], dailyQuota: 2, quotaKey: 'test-quota' }), true);
  const res = makeRes();
  assert.equal(guardRequest(req(), res, { methods: ['GET'], dailyQuota: 2, quotaKey: 'test-quota' }), false);
  assert.equal(res.statusCode, 429);
});
