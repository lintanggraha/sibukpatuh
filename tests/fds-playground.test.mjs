import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generateTransactions,
  evaluateRules,
  tradeoffCurve,
  riskScore,
  PRESETS,
  DEFAULT_RULES,
  EXPORT_COLUMNS,
  buildExportRows,
  transactionsToCsv,
  transactionsToJson,
} from '../src/services/fdsPlaygroundService.js';

test('generator deterministik untuk seed yang sama', () => {
  const a = generateTransactions(42);
  const b = generateTransactions(42);
  assert.deepEqual(a, b);
  assert.equal(a.length, 15000);
});

test('seed berbeda menghasilkan aliran berbeda', () => {
  assert.notDeepEqual(generateTransactions(42), generateTransactions(7));
});

test('proporsi fraud sesuai parameter dan pola lengkap', () => {
  const tx = generateTransactions(42, 600, 0.08);
  const fraud = tx.filter((t) => t.label === 'fraud');
  assert.equal(fraud.length, 48);
  const patterns = new Set(fraud.map((t) => t.pattern));
  assert.equal(patterns.size, 6);
});

test('metrik konsisten: TP+FN total fraud, FP+TN total sah', () => {
  const tx = generateTransactions(42);
  const result = evaluateRules(tx, DEFAULT_RULES);
  assert.equal(result.tp + result.fn, result.totalFraud);
  assert.equal(result.fp + result.tn, result.totalLegit);
  assert.equal(result.totalFraud + result.totalLegit, tx.length);
  assert.ok(result.detectionRate >= 0 && result.detectionRate <= 1);
  assert.ok(result.falsePositiveRatio >= 0 && result.falsePositiveRatio <= 1);
});

test('preset ketat menangkap lebih banyak fraud tapi FP lebih tinggi dari longgar', () => {
  const tx = generateTransactions(42);
  const longgar = evaluateRules(tx, PRESETS.longgar.rules);
  const seimbang = evaluateRules(tx, PRESETS.seimbang.rules);
  const ketat = evaluateRules(tx, PRESETS.ketat.rules);
  assert.ok(ketat.tp > seimbang.tp && seimbang.tp > longgar.tp);
  assert.ok(ketat.fp > seimbang.fp && seimbang.fp >= longgar.fp);
  assert.ok(ketat.detectionRate > longgar.detectionRate);
  assert.ok(ketat.falsePositiveRatio > longgar.falsePositiveRatio);
});

test('kerugian dicegah plus lolos sama dengan total nilai fraud', () => {
  const tx = generateTransactions(42);
  const totalFraudValue = tx
    .filter((t) => t.label === 'fraud')
    .reduce((sum, t) => sum + t.amount, 0);
  const result = evaluateRules(tx, DEFAULT_RULES);
  assert.equal(result.preventedLoss + result.escapedLoss, totalFraudValue);
});

test('skor risiko dalam rentang 0-100 dan rule mati tidak menyumbang', () => {
  const tx = generateTransactions(42);
  for (const row of tx) {
    const score = riskScore(row, DEFAULT_RULES);
    assert.ok(score >= 0 && score <= 100);
  }
  const oddHourTx = { amount: 100000, velocityPerHour: 1, hour: 2, newDevice: true, beneficiaryNew: false };
  const off = riskScore(oddHourTx, { ...DEFAULT_RULES, oddHourEnabled: false, newDeviceEnabled: false });
  const on = riskScore(oddHourTx, DEFAULT_RULES);
  assert.equal(off, 0);
  assert.ok(on > off);
});

test('kurva trade-off monoton: skor minimum naik, deteksi dan FP turun', () => {
  const tx = generateTransactions(42);
  const curve = tradeoffCurve(tx, DEFAULT_RULES);
  assert.equal(curve.length, 21);
  for (let i = 1; i < curve.length; i += 1) {
    assert.ok(curve[i].detectionRate <= curve[i - 1].detectionRate);
    assert.ok(curve[i].falsePositiveRatio <= curve[i - 1].falsePositiveRatio);
  }
});

test('velocity per hari memakai velocityPerDay dan batas maksimum 100', async () => {
  const { riskScore, DEFAULT_RULES, generateTransactions } = await import('../src/services/fdsPlaygroundService.js');
  const tx = { amount: 100000, velocityPerHour: 1, velocityPerDay: 80, hour: 12, newDevice: false, beneficiaryNew: false };
  const perDay = { ...DEFAULT_RULES, velocityUnit: 'day', velocityLimit: 50 };
  const perHour = { ...DEFAULT_RULES, velocityUnit: 'hour', velocityLimit: 50 };
  assert.equal(riskScore(tx, perDay), 15);
  assert.equal(riskScore(tx, perHour), 0);
  const txs = generateTransactions(42, 600, 0.08);
  assert.ok(txs.every((t) => t.velocityPerDay >= 1 && t.velocityPerDay <= 100));
  assert.ok(txs.filter((t) => t.pattern === 'mule-velocity').every((t) => t.velocityPerDay >= 35));
});

test('kanal yang tidak diawasi lolos tanpa skor, enam kanal tersedia', async () => {
  const { riskScore, DEFAULT_RULES, CHANNELS, generateTransactions } = await import('../src/services/fdsPlaygroundService.js');
  assert.deepEqual(CHANNELS, ['Mobile Banking', 'Laku Pandai', 'Internet Banking Corporate', 'Internet Banking Individual', 'ATM', 'CRM']);
  const tx = { amount: 50000000, velocityPerHour: 90, velocityPerDay: 90, hour: 2, newDevice: true, beneficiaryNew: true, rapidRoundTrip: true, minutesToExit: 1, fanOutCount: 50, fanInCount: 50, fanMeshCount: 50, smallRepeatCount: 50, dormantDays: 400, pairCount: 50, pairSeconds: 1, amount: 100000, channel: 'ATM' };
  assert.ok(riskScore(tx, DEFAULT_RULES) >= 80);
  assert.equal(riskScore(tx, { ...DEFAULT_RULES, channels: ['Mobile Banking'] }), 0);
  const txs = generateTransactions(42, 600, 0.08);
  assert.ok(txs.every((t) => CHANNELS.includes(t.channel)));
  for (const channel of CHANNELS) assert.ok(txs.some((t) => t.channel === channel), channel);
});

test('skoring manual memakai bobot pengguna, otomatis memakai bobot bawaan', async () => {
  const { riskScore, DEFAULT_RULES, DEFAULT_WEIGHTS } = await import('../src/services/fdsPlaygroundService.js');
  const tx = { amount: 10000000, velocityPerHour: 1, velocityPerDay: 1, hour: 12, newDevice: true, beneficiaryNew: true, channel: 'Mobile Banking' };
  assert.equal(riskScore(tx, DEFAULT_RULES), 15 + 10 + 5);
  const manual = { ...DEFAULT_RULES, scoringMode: 'manual', weights: { ...DEFAULT_WEIGHTS, amountOver: 10, newDevice: 60, beneficiaryNew: 0 } };
  assert.equal(riskScore(tx, manual), 70);
  const autoWithWeights = { ...manual, scoringMode: 'auto' };
  assert.equal(riskScore(tx, autoWithWeights), 30);
});

test('export berisi semua transaksi, label asli/fraud cocok simulasi', () => {
  const tx = generateTransactions(42);
  const rows = buildExportRows(tx, DEFAULT_RULES, 42);
  assert.equal(rows.length, 15000);
  assert.equal(rows.filter((r) => r.label === 'FRAUD').length, tx.filter((t) => t.label === 'fraud').length);
  assert.equal(rows.filter((r) => r.label === 'ASLI').length, tx.filter((t) => t.label === 'sah').length);
  assert.ok(rows.every((r) => r.seed === 42));
  assert.ok(rows.filter((r) => r.label === 'FRAUD').every((r) => r.pola_fraud !== '-'));
  assert.ok(rows.filter((r) => r.label === 'ASLI').every((r) => r.pola_fraud === '-'));
  const result = evaluateRules(tx, DEFAULT_RULES);
  assert.equal(rows.filter((r) => r.keputusan === 'BLOKIR').length, result.tp + result.fp);
  assert.equal(rows.filter((r) => r.keputusan === 'LOLOS').length, result.fn + result.tn);
});

test('export CSV titik koma ramah Excel, header dan jumlah baris benar', () => {
  const tx = generateTransactions(42);
  const csv = transactionsToCsv(tx, DEFAULT_RULES, 42);
  const lines = csv.replace(/^\uFEFF/, '').trimEnd().split('\r\n');
  assert.equal(lines[0], EXPORT_COLUMNS.join(';'));
  assert.equal(lines.length, 15001);
  assert.ok(lines.slice(1).every((line) => line.split(';').length === EXPORT_COLUMNS.length));
});

test('export JSON memuat seed dan 15000 transaksi berlabel', () => {
  const tx = generateTransactions(7);
  const parsed = JSON.parse(transactionsToJson(tx, DEFAULT_RULES, 7));
  assert.equal(parsed.seed, 7);
  assert.equal(parsed.jumlah_transaksi, 15000);
  assert.equal(parsed.transaksi.length, 15000);
  assert.ok(parsed.transaksi.every((r) => ['ASLI', 'FRAUD'].includes(r.label)));
  assert.ok(parsed.transaksi.every((r) => ['BLOKIR', 'LOLOS'].includes(r.keputusan)));
});

test('export dummy sampling punya rekening dummy asal dan tujuan', async () => {
  const { buildExportRows, generateTransactions, DEFAULT_RULES } = await import('../src/services/fdsPlaygroundService.js');
  const rows = buildExportRows(generateTransactions(42), DEFAULT_RULES, 42);
  assert.equal(rows.length, 15000);
  for (const row of rows.slice(0, 20)) {
    assert.match(row.rekening_asal_dummy, /^9\d{9}$/);
    assert.match(row.rekening_tujuan_dummy, /^9\d{9}$/);
    assert.notEqual(row.rekening_asal_dummy, row.rekening_tujuan_dummy);
  }
  const again = buildExportRows(generateTransactions(42), DEFAULT_RULES, 42);
  assert.equal(again[0].rekening_asal_dummy, rows[0].rekening_asal_dummy);
});

test('tiap kanal dinilai dengan batas ambang dan frekuensinya sendiri', async () => {
  const { riskScore, DEFAULT_RULES } = await import('../src/services/fdsPlaygroundService.js');
  const base = { amount: 20000000, velocityPerHour: 1, velocityPerDay: 1, hour: 12, newDevice: false, beneficiaryNew: false };
  // Rp20 jt melewati ambang Mobile Banking (Rp5 jt) tapi di bawah separuh ambang Corporate (Rp50 jt)
  assert.equal(riskScore({ ...base, channel: 'Mobile Banking' }, DEFAULT_RULES), 15);
  assert.equal(riskScore({ ...base, channel: 'Internet Banking Corporate' }, DEFAULT_RULES), 0);
  const custom = JSON.parse(JSON.stringify(DEFAULT_RULES));
  custom.channelRules['Mobile Banking'].amountThreshold = 100000000;
  assert.equal(riskScore({ ...base, channel: 'Mobile Banking' }, custom), 0);
});

test('bobot manual per kanal hanya berlaku di kanal itu', async () => {
  const { riskScore, DEFAULT_RULES, DEFAULT_WEIGHTS } = await import('../src/services/fdsPlaygroundService.js');
  const tx = { amount: 20000000, velocityPerHour: 1, velocityPerDay: 1, hour: 12, newDevice: false, beneficiaryNew: false, channel: 'Mobile Banking' };
  const rules = { ...DEFAULT_RULES, scoringMode: 'manual', weights: { ...DEFAULT_WEIGHTS }, channelWeights: { 'Mobile Banking': { ...DEFAULT_WEIGHTS, amountOver: 5 } } };
  assert.equal(riskScore(tx, rules), 5);
  assert.equal(riskScore({ ...tx, channel: 'ATM' }, rules), 15);
});

test('fraud QRIS tidak pernah lewat ATM atau CRM', async () => {
  const { generateTransactions } = await import('../src/services/fdsPlaygroundService.js');
  for (const seed of [42, 7, 12345]) {
    const qris = generateTransactions(seed).filter((tx) => tx.pattern === 'qris-gadungan');
    assert.ok(qris.length > 0);
    for (const tx of qris) assert.ok(['Mobile Banking', 'Laku Pandai', 'Internet Banking Individual'].includes(tx.channel), tx.channel);
  }
});

test('service dinonaktifkan per kanal menolak total di jamnya', async () => {
  const { riskScore, DEFAULT_RULES } = await import('../src/services/fdsPlaygroundService.js');
  const tx = { amount: 100000, velocityPerHour: 1, velocityPerDay: 1, hour: 2, newDevice: false, beneficiaryNew: false, channel: 'Mobile Banking' };
  const rules = JSON.parse(JSON.stringify(DEFAULT_RULES));
  rules.channelRules['Mobile Banking'].serviceOffEnabled = true;
  rules.channelRules['Mobile Banking'].serviceOffStart = 0;
  rules.channelRules['Mobile Banking'].serviceOffEnd = 5;
  assert.equal(riskScore(tx, rules), 100);
  assert.ok(riskScore({ ...tx, hour: 12 }, rules) < 100);
  assert.ok(riskScore({ ...tx, channel: 'ATM' }, rules) < 100);
});

test('dana masuk-keluar cepat menyumbang skor dan bisa dimatikan', async () => {
  const { riskScore, DEFAULT_RULES } = await import('../src/services/fdsPlaygroundService.js');
  const tx = { amount: 100000, velocityPerHour: 1, velocityPerDay: 1, hour: 12, newDevice: false, beneficiaryNew: false, rapidRoundTrip: true, channel: 'Mobile Banking' };
  assert.equal(riskScore(tx, DEFAULT_RULES), 15);
  assert.equal(riskScore(tx, { ...DEFAULT_RULES, rapidRoundTripEnabled: false }), 0);
});

test('pola 1 ke banyak, banyak ke 1, banyak ke banyak bisa diatur sendiri', async () => {
  const { riskScore, DEFAULT_RULES } = await import('../src/services/fdsPlaygroundService.js');
  const base = { amount: 100000, velocityPerHour: 1, velocityPerDay: 1, hour: 12, newDevice: false, beneficiaryNew: false, minutesToExit: 9999, channel: 'Mobile Banking' };
  assert.equal(riskScore({ ...base, fanOutCount: 20 }, DEFAULT_RULES), 5);
  assert.equal(riskScore({ ...base, fanInCount: 20 }, DEFAULT_RULES), 5);
  assert.equal(riskScore({ ...base, fanMeshCount: 20 }, DEFAULT_RULES), 5);
  assert.equal(riskScore({ ...base, fanOutCount: 20 }, { ...DEFAULT_RULES, fanOutMaxAccounts: 50 }), 0);
  assert.equal(riskScore({ ...base, minutesToExit: 3 }, { ...DEFAULT_RULES, rapidRoundTripMaxMinutes: 2 }), 0);
});

test('nominal kecil berulang dan dormant bisa diatur sendiri', async () => {
  const { riskScore, DEFAULT_RULES } = await import('../src/services/fdsPlaygroundService.js');
  const base = { amount: 100000, velocityPerHour: 1, velocityPerDay: 1, hour: 12, newDevice: false, beneficiaryNew: false, minutesToExit: 9999, channel: 'Mobile Banking' };
  assert.equal(riskScore({ ...base, smallRepeatCount: 30 }, DEFAULT_RULES), 5);
  assert.equal(riskScore({ ...base, smallRepeatCount: 30 }, { ...DEFAULT_RULES, smallRepeatMinCount: 50 }), 0);
  assert.equal(riskScore({ ...base, dormantDays: 200 }, DEFAULT_RULES), 5);
  assert.equal(riskScore({ ...base, dormantDays: 200 }, { ...DEFAULT_RULES, dormantMinDays: 365 }), 0);
});

test('jendela detik pola jaringan benar-benar mengubah skor', async () => {
  const { riskScore, DEFAULT_RULES, generateTransactions } = await import('../src/services/fdsPlaygroundService.js');
  const base = { amount: 100000, velocityPerHour: 1, velocityPerDay: 1, hour: 12, newDevice: false, beneficiaryNew: false, minutesToExit: 9999, channel: 'Mobile Banking' };
  // 20 rekening dalam 3 detik kena di jendela bawaan 5 detik.
  assert.equal(riskScore({ ...base, fanOutCount: 20, fanOutSeconds: 3 }, DEFAULT_RULES), 5);
  // Jumlah sama tapi menyebar 60 detik: lolos di jendela 5 detik,
  // kena lagi begitu jendelanya dilebarkan ke 120 detik.
  assert.equal(riskScore({ ...base, fanOutCount: 20, fanOutSeconds: 60 }, DEFAULT_RULES), 0);
  assert.equal(riskScore({ ...base, fanOutCount: 20, fanOutSeconds: 60 }, { ...DEFAULT_RULES, fanOutWindowSeconds: 120 }), 5);
  assert.equal(riskScore({ ...base, fanInCount: 20, fanInSeconds: 60 }, DEFAULT_RULES), 0);
  assert.equal(riskScore({ ...base, fanMeshCount: 20, fanMeshSeconds: 60 }, { ...DEFAULT_RULES, fanMeshWindowSeconds: 120 }), 5);
  // Generator mengisi detiknya untuk semua transaksi.
  for (const tx of generateTransactions(42, 600)) {
    assert.ok(tx.fanOutSeconds >= 1 && tx.fanInSeconds >= 1 && tx.fanMeshSeconds >= 1);
  }
});

test('1 ke 1 berulang dalam jendela detik bisa diatur sendiri', async () => {
  const { riskScore, DEFAULT_RULES } = await import('../src/services/fdsPlaygroundService.js');
  const base = { amount: 100000, velocityPerHour: 1, velocityPerDay: 1, hour: 12, newDevice: false, beneficiaryNew: false, minutesToExit: 9999, channel: 'Mobile Banking' };
  assert.equal(riskScore({ ...base, pairCount: 20, pairSeconds: 3 }, DEFAULT_RULES), 5);
  assert.equal(riskScore({ ...base, pairCount: 20, pairSeconds: 300 }, DEFAULT_RULES), 0);
  assert.equal(riskScore({ ...base, pairCount: 20, pairSeconds: 300 }, { ...DEFAULT_RULES, pairWindowSeconds: 600 }), 5);
});
