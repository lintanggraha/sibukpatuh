import test from 'node:test';
import assert from 'node:assert/strict';
import { generateRoadmap, computeMonthlyLoad, buildMonthLabels } from '../src/services/roadmapService.js';

const findings = [
  {
    framework: 'ISO 27001',
    severity: 'critical',
    criticalityScore: 9,
    effort: 'high',
    recommendations: [{ action: 'Terapkan enkripsi data', priority: 'immediate' }],
  },
  {
    framework: 'NIST CSF',
    severity: 'success',
    criticalityScore: 1,
    recommendations: [{ action: 'Tidak perlu tindakan', priority: 'low' }],
  },
];

test('generateRoadmap melewati temuan sukses dan membuat task', () => {
  const { tasks, stats } = generateRoadmap(findings);
  assert.equal(tasks.length, 1);
  assert.equal(stats.totalTasks, 1);
  assert.equal(stats.immediateCount, 1);
  assert.ok(tasks[0].startMonth >= 1 && tasks[0].endMonth <= 12);
});

test('generateRoadmap tanpa temuan menghasilkan roadmap kosong', () => {
  const { tasks, stats } = generateRoadmap([]);
  assert.equal(tasks.length, 0);
  assert.equal(stats.totalTasks, 0);
});

test('computeMonthlyLoad menghasilkan 12 bulan', () => {
  const { tasks } = generateRoadmap(findings);
  const load = computeMonthlyLoad(tasks);
  assert.equal(load.length, 12);
  assert.ok(load.some((m) => m.count > 0));
});

test('buildMonthLabels menghasilkan 12 label', () => {
  assert.equal(buildMonthLabels(false, new Date('2026-12-21')).length, 12);
  assert.equal(buildMonthLabels(true, new Date('2026-12-21')).length, 12);
});
