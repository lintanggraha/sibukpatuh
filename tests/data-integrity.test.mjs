import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;

test('semua dataset JSON di public/data valid', () => {
  const dir = join(root, 'public/data');
  const files = readdirSync(dir).filter((f) => f.endsWith('.json'));
  assert.ok(files.length >= 10, `dataset ditemukan: ${files.length}`);
  for (const file of files) {
    assert.doesNotThrow(() => JSON.parse(readFileSync(join(dir, file), 'utf8')), file);
  }
});

test('sitemap mencakup semua route statis di router', () => {
  const router = readFileSync(join(root, 'src/router/index.js'), 'utf8');
  const routes = [...router.matchAll(/path: '([^']+)'/g)]
    .map((m) => m[1])
    .filter((p) => !p.includes(':'));
  const sitemap = readFileSync(join(root, 'public/sitemap.xml'), 'utf8');
  for (const route of routes) {
    const url = route === '/' ? 'https://sibukpatuh.net/' : `https://sibukpatuh.net${route}`;
    assert.ok(sitemap.includes(`<loc>${url}</loc>`), `sitemap kehilangan ${url}`);
  }
});
