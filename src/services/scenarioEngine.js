/**
 * Mesin state Lab Skenario Fraud.
 *
 * Murni dan tanpa efek samping: data skenario masuk, run baru keluar.
 * Satu run adalah daftar keputusan yang sudah diambil pemain. Skor
 * dihitung dari akumulasi dampak tiap pilihan:
 * - prevented : kerugian yang berhasil dicegah, dalam juta rupiah
 * - friction  : poin friksi nasabah (makin kecil makin baik)
 * - minutes   : menit yang terbuang sebelum keputusan berdampak
 */

export function getNode(scenario, nodeId) {
  return scenario.nodes[nodeId] || null;
}

export function createRun(scenario) {
  return {
    scenarioId: scenario.id,
    currentNodeId: scenario.startNode,
    history: [],
    finished: false,
  };
}

export function choose(scenario, run, choiceId) {
  if (run.finished) throw new Error('Run sudah selesai');
  const node = getNode(scenario, run.currentNodeId);
  if (!node || node.type === 'end') throw new Error(`Node tidak valid: ${run.currentNodeId}`);
  const choice = (node.choices || []).find((c) => c.id === choiceId);
  if (!choice) throw new Error(`Pilihan tidak ditemukan: ${choiceId}`);
  const nextNode = getNode(scenario, choice.next);
  if (!nextNode) throw new Error(`Node tujuan tidak ditemukan: ${choice.next}`);
  return {
    ...run,
    currentNodeId: choice.next,
    finished: nextNode.type === 'end',
    history: [
      ...run.history,
      {
        nodeId: node.id,
        nodeTitle: node.title,
        time: node.time,
        choiceId: choice.id,
        choiceLabel: choice.label,
        consequence: choice.consequence,
        lesson: choice.lesson,
        score: { ...choice.score },
      },
    ],
  };
}

export function scoreRun(scenario, run) {
  const totals = run.history.reduce(
    (acc, step) => ({
      prevented: acc.prevented + (step.score.prevented || 0),
      friction: acc.friction + (step.score.friction || 0),
      minutes: acc.minutes + (step.score.minutes || 0),
    }),
    { prevented: 0, friction: 0, minutes: 0 }
  );
  const preventedRatio = scenario.totalAtRisk > 0
    ? Math.min(1, totals.prevented / scenario.totalAtRisk)
    : 0;
  const lost = Math.max(0, scenario.totalAtRisk - totals.prevented);
  let grade;
  if (preventedRatio >= 0.85 && totals.friction <= 18) grade = 'Analis Tangguh';
  else if (preventedRatio >= 0.65) grade = 'Sigap, Masih Ada Celah';
  else if (preventedRatio >= 0.4) grade = 'Terlambat Separuh Jalan';
  else grade = 'Dana Keburu Hilang';
  return { ...totals, lost, preventedRatio, grade, decisions: run.history.length };
}

/** Semua jalur dari node awal sampai node akhir, untuk validasi dan test. */
export function allPaths(scenario) {
  const paths = [];
  const walk = (nodeId, trail, seen) => {
    const node = getNode(scenario, nodeId);
    if (!node) return;
    if (node.type === 'end') {
      paths.push(trail);
      return;
    }
    if (seen.has(nodeId)) return;
    const nextSeen = new Set(seen).add(nodeId);
    for (const choice of node.choices || []) {
      walk(choice.next, [...trail, { nodeId, choiceId: choice.id }], nextSeen);
    }
  };
  walk(scenario.startNode, [], new Set());
  return paths;
}

/** Kembalikan daftar masalah struktur; array kosong berarti skenario sehat. */
export function validateScenario(scenario) {
  const problems = [];
  const nodes = scenario.nodes || {};
  if (!nodes[scenario.startNode]) problems.push('Node awal tidak ditemukan');
  const reachable = new Set();
  const walk = (nodeId) => {
    if (reachable.has(nodeId)) return;
    const node = nodes[nodeId];
    if (!node) {
      problems.push(`Node tujuan hilang: ${nodeId}`);
      return;
    }
    reachable.add(nodeId);
    if (node.type === 'end') return;
    if (!Array.isArray(node.choices) || node.choices.length < 2) {
      problems.push(`Node ${nodeId} punya kurang dari dua pilihan`);
    }
    for (const choice of node.choices || []) {
      if (!choice.score || typeof choice.score.prevented !== 'number') {
        problems.push(`Pilihan ${nodeId}/${choice.id} tidak punya skor lengkap`);
      }
      walk(choice.next);
    }
  };
  if (nodes[scenario.startNode]) walk(scenario.startNode);
  for (const nodeId of Object.keys(nodes)) {
    if (!reachable.has(nodeId)) problems.push(`Node yatim tidak terjangkau: ${nodeId}`);
  }
  const paths = allPaths(scenario);
  if (paths.length === 0) problems.push('Tidak ada jalur yang berakhir');
  for (const path of paths) {
    if (path.length < 5 || path.length > 7) {
      problems.push(`Jalur berisi ${path.length} keputusan, di luar rentang 5-7`);
      break;
    }
  }
  return problems;
}
