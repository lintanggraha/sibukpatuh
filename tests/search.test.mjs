import test from 'node:test';
import assert from 'node:assert/strict';
import { searchIndex, summarizeIndex, SOURCES } from '../src/services/searchIndexService.js';

function entry(overrides = {}) {
  const base = {
    id: 'A.8.24',
    title: 'Penggunaan Kriptografi',
    framework: 'iso27001',
    frameworkLabel: 'ISO 27001',
    icon: 'fa-lock',
    color: '#000',
    route: 'iso27001',
    aliases: [],
    ...overrides,
  };
  return {
    ...base,
    _titleLower: base.title.toLowerCase(),
    _idLower: String(base.id).toLowerCase(),
    _aliasesLower: (base.aliases || []).map((a) => String(a).toLowerCase()),
    _haystack: `${base.title} ${base.id}`.toLowerCase(),
  };
}

const index = [
  entry(),
  entry({ id: 'A.5.1', title: 'Kebijakan Keamanan Informasi' }),
  entry({ id: 'GV.OC-01', title: 'Misi Organisasi', framework: 'nist', frameworkLabel: 'NIST CSF' }),
];

test('pencarian kode kontrol persis menempatkan entri itu di urutan pertama', () => {
  const results = searchIndex(index, 'A.8.24');
  assert.equal(results[0].id, 'A.8.24');
});

test('pencarian kata judul menemukan entri terkait', () => {
  const results = searchIndex(index, 'kriptografi');
  assert.equal(results.length, 1);
  assert.equal(results[0].id, 'A.8.24');
});

test('semua token harus cocok', () => {
  assert.equal(searchIndex(index, 'kriptografi organisasi').length, 0);
});

test('filter framework membatasi hasil', () => {
  const results = searchIndex(index, 'organisasi', { framework: 'iso27001' });
  assert.equal(results.length, 0);
});

test('kueri kosong dan index tidak valid menghasilkan array kosong', () => {
  assert.deepEqual(searchIndex(index, '  '), []);
  assert.deepEqual(searchIndex(null, 'kripto'), []);
});

test('summarizeIndex menghitung entri per framework', () => {
  const summary = summarizeIndex(index);
  assert.equal(summary.find((s) => s.framework === 'iso27001').count, 2);
  assert.equal(summary.find((s) => s.framework === 'nist').count, 1);
});

test('SOURCES mencakup framework utama dan tidak ada file ganda', () => {
  const files = SOURCES.map((s) => s.file);
  assert.equal(new Set(files).size, files.length);
  assert.ok(SOURCES.length >= 10);
});
