import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const matrix = JSON.parse(readFileSync(join(root, 'public/data/fraud_matrix.json'), 'utf8'));
const antiFraud = JSON.parse(readFileSync(join(root, 'public/data/anti_fraud.json'), 'utf8'));
const router = readFileSync(join(root, 'src/router/index.js'), 'utf8');
const routes = new Set(
  [...router.matchAll(/path: '([^']+)'/g)].map((m) => m[1]).filter((p) => !p.includes(':'))
);
const topicIds = new Set(antiFraud.map((t) => t.id));

test('matriks punya 7 taktik dan 24 sampai 30 teknik', () => {
  assert.equal(matrix.tactics.length, 7);
  assert.ok(matrix.techniques.length >= 24 && matrix.techniques.length <= 30,
    `teknik ditemukan: ${matrix.techniques.length}`);
});

test('setiap taktik berisi 3 sampai 5 teknik', () => {
  for (const tactic of matrix.tactics) {
    const count = matrix.techniques.filter((t) => t.tactic === tactic.key).length;
    assert.ok(count >= 3 && count <= 5, `${tactic.key}: ${count} teknik`);
  }
});

test('semua teknik punya taktik valid dan ID unik', () => {
  const tacticKeys = new Set(matrix.tactics.map((t) => t.key));
  const ids = matrix.techniques.map((t) => t.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const tech of matrix.techniques) {
    assert.ok(tacticKeys.has(tech.tactic), `${tech.id}: taktik ${tech.tactic} tidak dikenal`);
    assert.ok(tech.title && tech.summary, `${tech.id}: judul dan ringkasan wajib ada`);
    assert.ok(Array.isArray(tech.signals) && tech.signals.length > 0, `${tech.id}: sinyal kosong`);
    assert.ok(Array.isArray(tech.red_flags) && tech.red_flags.length > 0, `${tech.id}: red flag kosong`);
  }
});

test('semua pola terkait valid dan setiap pola punya teknik', () => {
  const patternKeys = new Set(matrix.patterns.map((p) => p.key));
  assert.equal(matrix.patterns.length, 7);
  for (const tech of matrix.techniques) {
    assert.ok(Array.isArray(tech.patterns) && tech.patterns.length > 0, `${tech.id}: pola kosong`);
    for (const pattern of tech.patterns) {
      assert.ok(patternKeys.has(pattern), `${tech.id}: pola ${pattern} tidak dikenal`);
    }
  }
  for (const pattern of matrix.patterns) {
    const count = matrix.techniques.filter((t) => t.patterns.includes(pattern.key)).length;
    assert.ok(count > 0, `pola ${pattern.key} tidak punya teknik`);
    assert.ok(topicIds.has(pattern.topic_id), `pola ${pattern.key}: topik ${pattern.topic_id} tidak ada di anti_fraud.json`);
  }
});

test('topik terkait mengarah ke topik anti-fraud yang ada', () => {
  for (const tech of matrix.techniques) {
    assert.ok(Array.isArray(tech.related_topics) && tech.related_topics.length > 0,
      `${tech.id}: topik terkait kosong`);
    for (const topic of tech.related_topics) {
      assert.ok(topicIds.has(topic), `${tech.id}: topik ${topic} tidak ada di anti_fraud.json`);
    }
  }
});

test('tautan framework mengarah ke route yang ada', () => {
  for (const tech of matrix.techniques) {
    assert.ok(Array.isArray(tech.frameworks) && tech.frameworks.length > 0,
      `${tech.id}: rujukan framework kosong`);
    for (const fw of tech.frameworks) {
      assert.ok(routes.has(fw.route), `${tech.id}: route ${fw.route} tidak ada di router`);
      assert.ok(fw.label && fw.note, `${tech.id}: label dan catatan framework wajib ada`);
    }
  }
});

test('route matriks terdaftar di router dan sitemap', () => {
  assert.ok(routes.has('/anti-fraud/matriks'));
  const sitemap = readFileSync(join(root, 'public/sitemap.xml'), 'utf8');
  assert.ok(sitemap.includes('<loc>https://sibukpatuh.net/anti-fraud/matriks</loc>'));
});
