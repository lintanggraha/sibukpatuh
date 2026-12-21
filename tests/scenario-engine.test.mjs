import test from 'node:test';
import assert from 'node:assert/strict';
import { fraudScenarios } from '../src/data/fraudScenarios.js';
import {
  createRun, choose, scoreRun, allPaths, validateScenario, getNode,
} from '../src/services/scenarioEngine.js';

test('ada minimal tiga skenario dan semuanya valid strukturnya', () => {
  assert.ok(fraudScenarios.length >= 3);
  for (const scenario of fraudScenarios) {
    assert.deepEqual(validateScenario(scenario), [], scenario.id);
  }
});

test('semua jalur keputusan berakhir di node akhir dalam 5-7 keputusan', () => {
  for (const scenario of fraudScenarios) {
    const paths = allPaths(scenario);
    assert.ok(paths.length > 0, scenario.id);
    for (const path of paths) {
      assert.ok(path.length >= 5 && path.length <= 7, `${scenario.id}: ${path.length}`);
      let run = createRun(scenario);
      for (const step of path) run = choose(scenario, run, step.choiceId);
      assert.equal(run.finished, true, scenario.id);
      assert.equal(getNode(scenario, run.currentNodeId).type, 'end');
    }
  }
});

test('tidak ada node yatim dan setiap pilihan punya skor lengkap', () => {
  for (const scenario of fraudScenarios) {
    const problems = validateScenario(scenario);
    assert.equal(problems.filter((p) => p.includes('yatim')).length, 0, scenario.id);
    for (const node of Object.values(scenario.nodes)) {
      if (node.type === 'end') continue;
      assert.equal(node.choices.length, 3, `${scenario.id}/${node.id}`);
      for (const choice of node.choices) {
        assert.equal(typeof choice.score.prevented, 'number');
        assert.equal(typeof choice.score.friction, 'number');
        assert.equal(typeof choice.score.minutes, 'number');
        assert.ok(choice.consequence.length > 20);
        assert.ok(choice.lesson.length > 20);
      }
    }
  }
});

test('skor terhitung dari akumulasi pilihan dan jalur terbaik mengalahkan jalur terburuk', () => {
  for (const scenario of fraudScenarios) {
    const scored = allPaths(scenario).map((path) => {
      let run = createRun(scenario);
      for (const step of path) run = choose(scenario, run, step.choiceId);
      return scoreRun(scenario, run);
    });
    const best = Math.max(...scored.map((s) => s.prevented));
    const worst = Math.min(...scored.map((s) => s.prevented));
    assert.ok(best > worst, scenario.id);
    assert.ok(best <= scenario.totalAtRisk + 200, scenario.id);
    for (const score of scored) {
      assert.ok(score.lost >= 0);
      assert.ok(score.preventedRatio >= 0 && score.preventedRatio <= 1);
      assert.ok(score.grade.length > 0);
      assert.equal(score.decisions >= 5, true);
    }
  }
});

test('choose menolak pilihan tidak dikenal dan run yang sudah selesai', () => {
  const scenario = fraudScenarios[0];
  assert.throws(() => choose(scenario, createRun(scenario), 'tidak-ada'));
  let run = createRun(scenario);
  for (const step of allPaths(scenario)[0]) run = choose(scenario, run, step.choiceId);
  assert.throws(() => choose(scenario, run, 'apa-saja'));
});

test('run tidak mengubah data skenario asli', () => {
  const scenario = fraudScenarios[0];
  const snapshot = JSON.stringify(scenario);
  let run = createRun(scenario);
  run = choose(scenario, run, getNode(scenario, run.currentNodeId).choices[0].id);
  assert.equal(JSON.stringify(scenario), snapshot);
  assert.equal(run.history.length, 1);
});

test('reviewStep mengurutkan ketiga jawaban dan menandai yang paling benar', async () => {
  const { reviewStep, reviewRun } = await import('../src/services/scenarioEngine.js');
  for (const scenario of fraudScenarios) {
    let run = createRun(scenario);
    while (!run.finished) {
      const node = getNode(scenario, run.currentNodeId);
      run = choose(scenario, run, node.choices[node.choices.length - 1].id);
    }
    const reviews = reviewRun(scenario, run);
    assert.equal(reviews.length, run.history.length);
    for (const review of reviews) {
      assert.equal(review.choices.length, 3);
      assert.equal(review.choices[0].isBest, true);
      assert.equal(review.choices[0].rankLabel, 'Paling benar');
      assert.ok(review.choices[0].value >= review.choices[1].value);
      assert.ok(review.choices[1].value >= review.choices[2].value);
      assert.equal(review.choices.filter((c) => c.chosen).length, 1);
      assert.ok(review.verdict.length > 0);
      for (const choice of review.choices) {
        assert.ok(choice.consequence.length > 0);
        assert.ok(choice.lesson.length > 0);
      }
    }
    const first = reviewStep(scenario, run.history[0]);
    assert.equal(first.bestChoiceId, first.choices[0].id);
  }
});
