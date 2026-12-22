/**
 * FDS Playground Service
 *
 * Logika inti simulasi fraud detection system: generator aliran transaksi
 * deterministik (seed tetap), evaluasi rule, dan metrik trade-off.
 * Semua fungsi murni agar bisa diuji dan hasilnya konsisten.
 *
 * Data ini simulasi edukatif, bukan data nasabah dan bukan ambang rule
 * bank mana pun.
 */

/* -------------------------------------------------------------------------- */
/* RNG deterministik (mulberry32)                                             */
/* -------------------------------------------------------------------------- */

export function createRng(seed = 42) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* -------------------------------------------------------------------------- */
/* Generator transaksi                                                        */
/* -------------------------------------------------------------------------- */

export const CHANNELS = [
  'Mobile Banking',
  'Laku Pandai',
  'Internet Banking Corporate',
  'Internet Banking Individual',
  'ATM',
  'CRM',
];

// Bobot kanal transaksi sah: mobile paling ramai, corporate paling sepi.
const LEGIT_CHANNEL_POOL = [
  'Mobile Banking', 'Mobile Banking', 'Mobile Banking', 'Mobile Banking',
  'Internet Banking Individual', 'Internet Banking Individual',
  'ATM', 'ATM', 'Laku Pandai', 'CRM', 'Internet Banking Corporate',
];

const FRAUD_PATTERNS = [
  'social-engineering',
  'mule-velocity',
  'account-takeover',
  'qris-gadungan',
  'judol-deposit',
  'dormant-burst',
];

export const PATTERN_LABELS = {
  sah: 'Nasabah sah',
  'social-engineering': 'Social engineering',
  'mule-velocity': 'Mule velocity',
  'account-takeover': 'Account takeover',
  'qris-gadungan': 'QRIS merchant gadungan',
  'judol-deposit': 'Deposit judi online',
  'dormant-burst': 'Rekening dormant tiba-tiba aktif',
};

function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

// Detik yang dibutuhkan sampai jumlah rekening pola jaringan tercapai.
// Fraud kebanyakan secepat mesin (1-5 detik), sebagian melambat sampai
// dua menit, jadi jendela waktu yang diatur pengguna benar-benar terasa:
// dipersempit sinyalnya lepas, dilebarkan sinyalnya kembali.
function fanSeconds(rng, fastProbability) {
  return rng() < fastProbability
    ? 1 + Math.floor(rng() * 5)
    : 6 + Math.floor(rng() * 115);
}

function logNormalAmount(rng, median, spread) {
  // Pendekatan sederhana: median dikali faktor eksponensial dari rng.
  const u = Math.max(rng(), 0.0001);
  const v = Math.max(rng(), 0.0001);
  const gauss = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  return Math.round((median * Math.exp(spread * gauss)) / 1000) * 1000;
}

function legitTransaction(rng, id) {
  // Jam sah terkonsentrasi di jam aktif, sesekali malam.
  const hourRoll = rng();
  const hour = hourRoll < 0.85
    ? 6 + Math.floor(rng() * 17) // 06.00 - 22.59
    : Math.floor(rng() * 24);
  return {
    id,
    label: 'sah',
    pattern: 'sah',
    amount: Math.max(10000, logNormalAmount(rng, 350000, 0.9)),
    hour,
    channel: pick(rng, LEGIT_CHANNEL_POOL),
    newDevice: rng() < 0.04,
    velocityPerHour: 1 + Math.floor(Math.pow(rng(), 2) * 6), // 1-6, condong rendah
    velocityPerDay: 1 + Math.floor(Math.pow(rng(), 2) * 20), // 1-20 per hari
    beneficiaryNew: rng() < 0.12,
    rapidRoundTrip: rng() < 0.02,
    minutesToExit: 60 + Math.floor(rng() * 1400), // dana mengendap berjam-jam
    fanOutCount: 1 + Math.floor(Math.pow(rng(), 2) * 4),
    fanInCount: 1 + Math.floor(Math.pow(rng(), 2) * 4),
    fanMeshCount: 1 + Math.floor(Math.pow(rng(), 2) * 3),
    // Manusia menyebar transaksinya berjam-jam, bukan hitungan detik.
    fanOutSeconds: 600 + Math.floor(rng() * 85800),
    pairCount: 1 + Math.floor(Math.pow(rng(), 2) * 4),
    pairSeconds: 600 + Math.floor(rng() * 85800),
    fanInSeconds: 600 + Math.floor(rng() * 85800),
    fanMeshSeconds: 600 + Math.floor(rng() * 85800),
    smallRepeatCount: 1 + Math.floor(Math.pow(rng(), 2) * 5),
    dormantDays: Math.floor(rng() * 20),
  };
}

function fraudTransaction(rng, id, pattern) {
  const base = {
    id,
    label: 'fraud',
    pattern,
    amount: 0,
    hour: 0,
    channel: 'Mobile Banking',
    newDevice: false,
    velocityPerHour: 1,
    velocityPerDay: 1,
    beneficiaryNew: true,
    rapidRoundTrip: false,
    minutesToExit: 120,
    fanOutCount: 2,
    fanInCount: 2,
    fanMeshCount: 2,
    fanOutSeconds: 60,
    pairCount: 2,
    pairSeconds: 60,
    fanInSeconds: 60,
    fanMeshSeconds: 60,
    smallRepeatCount: 2,
    dormantDays: 0,
  };
  if (pattern === 'social-engineering') {
    // Nasabah ditipu transfer besar, sering di luar jam wajar, penerima baru.
    base.amount = Math.max(2000000, logNormalAmount(rng, 18000000, 0.7));
    base.hour = rng() < 0.55 ? Math.floor(rng() * 6) : 6 + Math.floor(rng() * 17);
    base.channel = pick(rng, ['Mobile Banking', 'Internet Banking Individual', 'Laku Pandai']);
    base.velocityPerHour = 1 + Math.floor(rng() * 3);
    base.velocityPerDay = 1 + Math.floor(rng() * 8);
    base.rapidRoundTrip = rng() < 0.25;
    base.minutesToExit = base.rapidRoundTrip ? 1 + Math.floor(rng() * 9) : 60 + Math.floor(rng() * 600);
    base.fanOutCount = 2 + Math.floor(rng() * 6);
    base.fanInCount = 1 + Math.floor(rng() * 4);
    base.fanMeshCount = 2 + Math.floor(rng() * 6);
    base.fanOutSeconds = fanSeconds(rng, 0.7);
    base.fanInSeconds = fanSeconds(rng, 0.7);
    base.fanMeshSeconds = fanSeconds(rng, 0.7);
    base.pairCount = 3 + Math.floor(rng() * 15);
    base.pairSeconds = fanSeconds(rng, 0.75);
    base.smallRepeatCount = 2 + Math.floor(rng() * 6);
    base.dormantDays = Math.floor(rng() * 30);
  } else if (pattern === 'mule-velocity') {
    // Rekening penampung: banyak transaksi menengah dalam sejam.
    base.amount = Math.max(500000, logNormalAmount(rng, 4500000, 0.6));
    base.hour = 6 + Math.floor(rng() * 18);
    base.channel = pick(rng, ['Mobile Banking', 'Internet Banking Individual', 'Internet Banking Corporate', 'Laku Pandai']);
    base.velocityPerHour = 8 + Math.floor(rng() * 18); // 8-25
    base.velocityPerDay = 35 + Math.floor(rng() * 66); // 35-100 per hari
    base.rapidRoundTrip = rng() < 0.85;
    base.minutesToExit = base.rapidRoundTrip ? Math.floor(rng() * 5) : 30 + Math.floor(rng() * 300);
    base.fanOutCount = 8 + Math.floor(rng() * 30);
    base.fanInCount = 8 + Math.floor(rng() * 30);
    base.fanMeshCount = 10 + Math.floor(rng() * 40);
    base.fanOutSeconds = fanSeconds(rng, 0.95);
    base.fanInSeconds = fanSeconds(rng, 0.95);
    base.fanMeshSeconds = fanSeconds(rng, 0.95);
    base.pairCount = 3 + Math.floor(rng() * 15);
    base.pairSeconds = fanSeconds(rng, 0.9);
    base.smallRepeatCount = 10 + Math.floor(rng() * 40);
    base.dormantDays = Math.floor(rng() * 60);
  } else if (pattern === 'account-takeover') {
    // Akun diambil alih: perangkat baru, jam ganjil, nominal menguras saldo.
    base.amount = Math.max(1000000, logNormalAmount(rng, 9000000, 0.8));
    base.hour = rng() < 0.7 ? Math.floor(rng() * 7) : Math.floor(rng() * 24);
    base.channel = pick(rng, ['Mobile Banking', 'Internet Banking Individual', 'Internet Banking Corporate']);
    base.newDevice = rng() < 0.9;
    base.velocityPerHour = 2 + Math.floor(rng() * 6);
    base.velocityPerDay = 5 + Math.floor(rng() * 36); // 5-40 per hari
    base.rapidRoundTrip = rng() < 0.4;
    base.minutesToExit = base.rapidRoundTrip ? 1 + Math.floor(rng() * 14) : 60 + Math.floor(rng() * 600);
    base.fanOutCount = 3 + Math.floor(rng() * 10);
    base.fanInCount = 1 + Math.floor(rng() * 3);
    base.fanMeshCount = 3 + Math.floor(rng() * 10);
    base.fanOutSeconds = fanSeconds(rng, 0.8);
    base.fanInSeconds = fanSeconds(rng, 0.8);
    base.fanMeshSeconds = fanSeconds(rng, 0.8);
    base.pairCount = 3 + Math.floor(rng() * 15);
    base.pairSeconds = fanSeconds(rng, 0.85);
    base.smallRepeatCount = 2 + Math.floor(rng() * 8);
    base.dormantDays = Math.floor(rng() * 30);
  } else if (pattern === 'judol-deposit') {
    // Pola publik BI/PPATK: nominal kecil berulang, banyak pengirim ke satu
    // penampung, aktif malam-dini hari, dominan QRIS.
    base.amount = pick(rng, [30000, 50000, 100000, 100000, 200000, 300000]);
    base.hour = rng() < 0.45 ? Math.floor(rng() * 5) : 18 + Math.floor(rng() * 6);
    base.channel = pick(rng, ['Mobile Banking', 'Mobile Banking', 'Laku Pandai', 'Internet Banking Individual']);
    base.velocityPerHour = 6 + Math.floor(rng() * 25);
    base.velocityPerDay = 40 + Math.floor(rng() * 61);
    base.beneficiaryNew = rng() < 0.6;
    base.rapidRoundTrip = rng() < 0.7;
    base.minutesToExit = base.rapidRoundTrip ? Math.floor(rng() * 8) : 60 + Math.floor(rng() * 600);
    base.fanOutCount = 3 + Math.floor(rng() * 10);
    base.fanInCount = 15 + Math.floor(rng() * 40);
    base.fanMeshCount = 10 + Math.floor(rng() * 30);
    base.fanOutSeconds = fanSeconds(rng, 0.75);
    base.fanInSeconds = fanSeconds(rng, 0.95);
    base.fanMeshSeconds = fanSeconds(rng, 0.95);
    base.pairCount = 3 + Math.floor(rng() * 15);
    base.pairSeconds = fanSeconds(rng, 0.8);
    base.smallRepeatCount = 20 + Math.floor(rng() * 60);
    base.dormantDays = Math.floor(rng() * 30);
  } else if (pattern === 'dormant-burst') {
    // Pola publik BI/PPATK: rekening lama tidak aktif, tiba-tiba transaksi
    // besar dan cepat, perangkat baru.
    base.amount = Math.max(1000000, logNormalAmount(rng, 15000000, 0.8));
    base.hour = Math.floor(rng() * 24);
    base.channel = pick(rng, ['Mobile Banking', 'Internet Banking Individual', 'ATM', 'CRM']);
    base.newDevice = rng() < 0.85;
    base.velocityPerHour = 3 + Math.floor(rng() * 12);
    base.velocityPerDay = 10 + Math.floor(rng() * 40);
    base.beneficiaryNew = rng() < 0.9;
    base.rapidRoundTrip = rng() < 0.6;
    base.minutesToExit = base.rapidRoundTrip ? 1 + Math.floor(rng() * 9) : 60 + Math.floor(rng() * 600);
    base.fanOutCount = 4 + Math.floor(rng() * 12);
    base.fanInCount = 2 + Math.floor(rng() * 8);
    base.fanMeshCount = 4 + Math.floor(rng() * 12);
    base.fanOutSeconds = fanSeconds(rng, 0.85);
    base.fanInSeconds = fanSeconds(rng, 0.85);
    base.fanMeshSeconds = fanSeconds(rng, 0.85);
    base.pairCount = 3 + Math.floor(rng() * 15);
    base.pairSeconds = fanSeconds(rng, 0.7);
    base.smallRepeatCount = 2 + Math.floor(rng() * 8);
    base.dormantDays = 90 + Math.floor(rng() * 600);
  } else {
    // QRIS merchant gadungan: nominal kecil-menengah, berulang.
    base.amount = Math.max(50000, logNormalAmount(rng, 750000, 0.7));
    base.hour = 7 + Math.floor(rng() * 16);
    base.channel = pick(rng, ['Mobile Banking', 'Laku Pandai', 'Internet Banking Individual']); // QRIS dibayar dari aplikasi, bukan ATM/CRM
    base.velocityPerHour = 4 + Math.floor(rng() * 10); // 4-13
    base.velocityPerDay = 15 + Math.floor(rng() * 66); // 15-80 per hari
    base.beneficiaryNew = rng() < 0.8;
    base.rapidRoundTrip = rng() < 0.5;
    base.minutesToExit = base.rapidRoundTrip ? 1 + Math.floor(rng() * 9) : 60 + Math.floor(rng() * 600);
    base.fanOutCount = 2 + Math.floor(rng() * 8);
    base.fanInCount = 5 + Math.floor(rng() * 20);
    base.fanMeshCount = 5 + Math.floor(rng() * 20);
    base.fanOutSeconds = fanSeconds(rng, 0.75);
    base.fanInSeconds = fanSeconds(rng, 0.9);
    base.fanMeshSeconds = fanSeconds(rng, 0.9);
    base.pairCount = 3 + Math.floor(rng() * 15);
    base.pairSeconds = fanSeconds(rng, 0.6);
    base.smallRepeatCount = 8 + Math.floor(rng() * 25);
    base.dormantDays = Math.floor(rng() * 60);
  }
  return base;
}

/**
 * Bangun aliran transaksi simulasi.
 * @param {number} seed
 * @param {number} total jumlah transaksi (default 15000)
 * @param {number} fraudRate proporsi fraud (default 0.08)
 */
export function generateTransactions(seed = 42, total = 15000, fraudRate = 0.08) {
  const rng = createRng(seed);
  const fraudCount = Math.round(total * fraudRate);
  const transactions = [];
  for (let i = 0; i < total - fraudCount; i += 1) {
    transactions.push(legitTransaction(rng, `TX-${String(i + 1).padStart(4, '0')}`));
  }
  for (let i = 0; i < fraudCount; i += 1) {
    const pattern = FRAUD_PATTERNS[i % FRAUD_PATTERNS.length];
    transactions.push(fraudTransaction(rng, `TX-${String(total - fraudCount + i + 1).padStart(4, '0')}`, pattern));
  }
  // Acak urutan secara deterministik agar fraud tersebar di aliran.
  for (let i = transactions.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [transactions[i], transactions[j]] = [transactions[j], transactions[i]];
  }
  return transactions;
}

/* -------------------------------------------------------------------------- */
/* Rule dan skor risiko                                                       */
/* -------------------------------------------------------------------------- */

// Bobot bawaan mengikuti praktik FDS nyata dan berjumlah tepat 100.
// Sinyal perilaku paling berat: velocity dan perangkat baru adalah
// penanda pengambilalihan dan penampungan yang paling sulit dipalsukan.
// Nominal di tengah karena nasabah sah juga transfer besar. Penerima
// baru menengah. Jam tidak wajar paling ringan karena banyak nasabah
// sah bertransaksi malam, sinyal ini hanya penguat, bukan penentu.
export const DEFAULT_WEIGHTS = {
  amountOver: 15,
  amountHalf: 5,
  velocityOver: 15,
  velocityHalf: 10,
  oddHour: 5,
  newDevice: 10,
  beneficiaryNew: 5,
  rapidRoundTrip: 15,
  fanOut: 5,
  fanIn: 5,
  fanMesh: 5,
  smallRepeat: 5,
  dormantBurst: 5,
  pairRepeat: 5,
};

// Batas bawaan per kanal mengikuti karakter salurannya: corporate
// nominalnya besar dan frekuensinya harian, laku pandai nominal kecil
// tapi frekuensi tinggi, ATM dibatasi tarik tunai.
export const DEFAULT_CHANNEL_RULES = {
  'Mobile Banking': { amountThreshold: 5000000, velocityLimit: 8, velocityUnit: 'hour', serviceOffEnabled: false, serviceOffStart: 0, serviceOffEnd: 5 },
  'Laku Pandai': { amountThreshold: 2000000, velocityLimit: 20, velocityUnit: 'hour', serviceOffEnabled: false, serviceOffStart: 0, serviceOffEnd: 5 },
  'Internet Banking Corporate': { amountThreshold: 50000000, velocityLimit: 20, velocityUnit: 'day', serviceOffEnabled: false, serviceOffStart: 0, serviceOffEnd: 5 },
  'Internet Banking Individual': { amountThreshold: 10000000, velocityLimit: 8, velocityUnit: 'hour', serviceOffEnabled: false, serviceOffStart: 0, serviceOffEnd: 5 },
  ATM: { amountThreshold: 5000000, velocityLimit: 10, velocityUnit: 'hour', serviceOffEnabled: false, serviceOffStart: 0, serviceOffEnd: 5 },
  CRM: { amountThreshold: 10000000, velocityLimit: 20, velocityUnit: 'day', serviceOffEnabled: false, serviceOffStart: 0, serviceOffEnd: 5 },
};

export function channelBounds(rules, channel) {
  const perChannel = rules.channelRules && channel ? rules.channelRules[channel] : null;
  return {
    amountThreshold: perChannel?.amountThreshold ?? rules.amountThreshold,
    velocityLimit: perChannel?.velocityLimit ?? rules.velocityLimit,
    velocityUnit: perChannel?.velocityUnit ?? rules.velocityUnit,
  };
}

export const DEFAULT_RULES = {
  amountThreshold: 5000000, // rupiah
  velocityLimit: 8, // batas velocity, maksimum 100
  velocityUnit: 'hour', // 'hour' per jam atau 'day' per hari
  channels: [...CHANNELS], // kanal yang diawasi rule; di luar ini transaksi lolos tanpa skor
  oddHourEnabled: true,
  oddHourStart: 0, // jam mulai tidak wajar (inklusif)
  oddHourEnd: 5, // jam selesai tidak wajar (eksklusif)
  newDeviceEnabled: true,
  rapidRoundTripEnabled: true,
  rapidRoundTripMaxMinutes: 10, // dana keluar lagi dalam sekian menit = tidak normal
  fanOutEnabled: true,
  fanOutMaxAccounts: 5, // 1 rekening ke lebih dari sekian rekening
  fanOutWindowSeconds: 5,
  fanInEnabled: true,
  fanInMaxAccounts: 5, // lebih dari sekian rekening ke 1 rekening
  fanInWindowSeconds: 5,
  fanMeshEnabled: true,
  fanMeshMaxAccounts: 5, // banyak rekening ke banyak rekening
  fanMeshWindowSeconds: 5,
  smallRepeatEnabled: true,
  smallRepeatMaxAmount: 300000, // nominal kecil di bawah sekian rupiah
  smallRepeatMinCount: 10, // berulang lebih dari sekian kali
  dormantEnabled: true,
  dormantMinDays: 90, // tidak aktif lebih dari sekian hari lalu transaksi
  pairEnabled: true,
  pairMaxCount: 5, // 1 rekening ke 1 rekening yang sama lebih dari sekian kali
  pairWindowSeconds: 5,
  minRiskScore: 25, // 0-100
  scoringMode: 'auto', // 'auto' bobot bawaan, 'manual' bobot diatur pengguna
  weights: { ...DEFAULT_WEIGHTS },
  channelRules: JSON.parse(JSON.stringify(DEFAULT_CHANNEL_RULES)),
  channelWeights: {}, // bobot manual per kanal, kosong berarti ikut bobot umum
};

export const PRESETS = {
  longgar: {
    label: 'Longgar',
    description: 'Friksi minimum, fraud kecil dan samar banyak yang lolos.',
    why: 'Preset ini meniru bank yang paling takut mengganggu nasabah: ambang nominal tinggi, velocity longgar, sinyal jam ganjil dan perangkat baru dimatikan, garis blokir tinggi. Hasilnya hampir tidak ada nasabah sah terblokir, tetapi hanya fraud yang sangat mencolok yang tertangkap. Cocok sebagai pembanding harga kenyamanan, berbahaya bila dijadikan satu-satunya pagar.',
    rules: {
      amountThreshold: 25000000,
      velocityLimit: 20,
      oddHourEnabled: false,
      oddHourStart: 0,
      oddHourEnd: 5,
      newDeviceEnabled: false,
      minRiskScore: 35,
    },
  },
  seimbang: {
    label: 'Seimbang',
    description: 'Titik tengah yang biasa dicari tim anti-fraud.',
    why: 'Semua sinyal dinyalakan dengan ambang menengah dan garis blokir 25, sehingga kombinasi dua sinyal sedang saja sudah cukup memblokir. Mayoritas fraud tertangkap dengan friksi kecil. Inilah wilayah kerja FDS sungguhan: bukan mengejar nol fraud, melainkan kerugian dicegah terbesar per nasabah sah yang terganggu.',
    rules: { ...DEFAULT_RULES },
  },
  ketat: {
    label: 'Ketat',
    description: 'Hampir semua fraud tertangkap, nasabah sah ikut banyak terblokir.',
    why: 'Ambang diturunkan, rentang jam tidak wajar dilebarkan, garis blokir cuma 20 sehingga satu sinyal kuat saja hampir cukup. Detection rate mendekati sempurna, tetapi seperempat nasabah sah ikut terblokir dan antrean review meledak. Preset ini menunjukkan kenapa mengejar nol fraud itu mahal: alarm yang terlalu cerewet membuat analis berhenti mendengarkan.',
    rules: {
      amountThreshold: 2000000,
      velocityLimit: 4,
      oddHourEnabled: true,
      oddHourStart: 22,
      oddHourEnd: 6,
      newDeviceEnabled: true,
      minRiskScore: 20,
    },
  },
};

function isOddHour(hour, rules) {
  if (!rules.oddHourEnabled) return false;
  const { oddHourStart: start, oddHourEnd: end } = rules;
  if (start === end) return false;
  if (start < end) return hour >= start && hour < end;
  return hour >= start || hour < end; // rentang melewati tengah malam
}

/**
 * Skor risiko gabungan 0-100 dari sinyal transaksi terhadap rule aktif.
 * Sinyal yang rule-nya mati tidak menyumbang skor.
 */
export function riskScore(tx, rules) {
  if (tx.channel && Array.isArray(rules.channels) && !rules.channels.includes(tx.channel)) return 0;
  // Service kanal ini dinonaktifkan pada jam tertentu: transaksi di
  // rentang itu ditolak total, bukan sekadar kena poin.
  const channelRule = rules.channelRules && tx.channel ? rules.channelRules[tx.channel] : null;
  if (channelRule?.serviceOffEnabled && isOddHour(tx.hour, {
    oddHourEnabled: true,
    oddHourStart: channelRule.serviceOffStart ?? 0,
    oddHourEnd: channelRule.serviceOffEnd ?? 5,
  })) return 100;
  const channelWeights = rules.channelWeights && tx.channel ? rules.channelWeights[tx.channel] : null;
  const w = rules.scoringMode === 'manual'
    ? { ...DEFAULT_WEIGHTS, ...(rules.weights || {}), ...(channelWeights || {}) }
    : DEFAULT_WEIGHTS;
  const bounds = channelBounds(rules, tx.channel);
  let score = 0;
  if (tx.amount >= bounds.amountThreshold) score += w.amountOver;
  else if (tx.amount >= bounds.amountThreshold / 2) score += w.amountHalf;
  const velocity = bounds.velocityUnit === 'day' ? (tx.velocityPerDay ?? tx.velocityPerHour) : tx.velocityPerHour;
  if (velocity > bounds.velocityLimit) score += w.velocityOver;
  else if (velocity > bounds.velocityLimit / 2) score += w.velocityHalf;
  if (isOddHour(tx.hour, rules)) score += w.oddHour;
  if (rules.newDeviceEnabled && tx.newDevice) score += w.newDevice;
  if (tx.beneficiaryNew) score += w.beneficiaryNew;
  const exitMinutes = tx.minutesToExit ?? (tx.rapidRoundTrip ? 5 : 9999);
  if (rules.rapidRoundTripEnabled !== false && exitMinutes <= (rules.rapidRoundTripMaxMinutes ?? 10)) score += w.rapidRoundTrip ?? 15;
  if (rules.fanOutEnabled !== false && (tx.fanOutCount ?? 1) > (rules.fanOutMaxAccounts ?? 5) && (tx.fanOutSeconds ?? 0) <= (rules.fanOutWindowSeconds ?? 5)) score += w.fanOut ?? 5;
  if (rules.fanInEnabled !== false && (tx.fanInCount ?? 1) > (rules.fanInMaxAccounts ?? 5) && (tx.fanInSeconds ?? 0) <= (rules.fanInWindowSeconds ?? 5)) score += w.fanIn ?? 5;
  if (rules.fanMeshEnabled !== false && (tx.fanMeshCount ?? 1) > (rules.fanMeshMaxAccounts ?? 5) && (tx.fanMeshSeconds ?? 0) <= (rules.fanMeshWindowSeconds ?? 5)) score += w.fanMesh ?? 5;
  if (rules.smallRepeatEnabled !== false && tx.amount <= (rules.smallRepeatMaxAmount ?? 300000) && (tx.smallRepeatCount ?? 1) > (rules.smallRepeatMinCount ?? 10)) score += w.smallRepeat ?? 5;
  if (rules.dormantEnabled !== false && (tx.dormantDays ?? 0) >= (rules.dormantMinDays ?? 90)) score += w.dormantBurst ?? 5;
  if (rules.pairEnabled !== false && (tx.pairCount ?? 1) > (rules.pairMaxCount ?? 5) && (tx.pairSeconds ?? 999999) <= (rules.pairWindowSeconds ?? 5)) score += w.pairRepeat ?? 5;
  return Math.min(100, score);
}

export function isBlocked(tx, rules) {
  return riskScore(tx, rules) >= rules.minRiskScore;
}

/* -------------------------------------------------------------------------- */
/* Metrik                                                                     */
/* -------------------------------------------------------------------------- */

// Asumsi simulasi: tiap nasabah sah terblokir menimbulkan biaya friksi
// (komplain, gagal transaksi, churn) senilai ini. Angka edukatif.
export const FRICTION_COST_PER_FP = 150000;

export function evaluateRules(transactions, rules) {
  let tp = 0;
  let fn = 0;
  let fp = 0;
  let tn = 0;
  let preventedLoss = 0;
  let escapedLoss = 0;
  const blocked = [];
  const escaped = [];

  for (const tx of transactions) {
    const score = riskScore(tx, rules);
    const hit = score >= rules.minRiskScore;
    const row = blocked.length < 50 || escaped.length < 50 ? { ...tx, score, blocked: hit } : null;
    if (tx.label === 'fraud' && hit) {
      tp += 1;
      preventedLoss += tx.amount;
      if (row && blocked.length < 50) blocked.push(row);
    } else if (tx.label === 'fraud') {
      fn += 1;
      escapedLoss += tx.amount;
      if (row && escaped.length < 50) escaped.push(row);
    } else if (hit) {
      fp += 1;
      if (row && blocked.length < 50) blocked.push(row);
    } else {
      tn += 1;
    }
  }

  const totalFraud = tp + fn;
  const totalLegit = fp + tn;
  return {
    tp,
    fn,
    fp,
    tn,
    totalFraud,
    totalLegit,
    detectionRate: totalFraud ? tp / totalFraud : 0,
    falsePositiveRatio: totalLegit ? fp / totalLegit : 0,
    precision: tp + fp ? tp / (tp + fp) : 0,
    preventedLoss,
    escapedLoss,
    frictionCost: fp * FRICTION_COST_PER_FP,
    blocked,
    escaped,
  };
}

/**
 * Kurva trade-off: sapu skor risiko minimum dari 0 sampai 100,
 * kembalikan detection rate dan false positive ratio di tiap titik.
 */
export function tradeoffCurve(transactions, rules) {
  // Skor dihitung sekali, kurva dibaca dari distribusi skor.
  const fraudScores = [];
  const legitScores = [];
  for (const tx of transactions) {
    const score = riskScore(tx, rules);
    if (tx.label === 'fraud') fraudScores.push(score);
    else legitScores.push(score);
  }
  const points = [];
  for (let minRiskScore = 0; minRiskScore <= 100; minRiskScore += 5) {
    let tp = 0;
    let fp = 0;
    for (const score of fraudScores) if (score >= minRiskScore) tp += 1;
    for (const score of legitScores) if (score >= minRiskScore) fp += 1;
    points.push({
      minRiskScore,
      detectionRate: fraudScores.length ? tp / fraudScores.length : 0,
      falsePositiveRatio: legitScores.length ? fp / legitScores.length : 0,
    });
  }
  return points;
}

export function formatRupiah(value) {
  if (value >= 1e9) return `Rp${(value / 1e9).toFixed(2).replace('.', ',')} M`;
  if (value >= 1e6) return `Rp${(value / 1e6).toFixed(1).replace('.', ',')} jt`;
  if (value >= 1e3) return `Rp${Math.round(value / 1e3)} rb`;
  return `Rp${value}`;
}

/* -------------------------------------------------------------------------- */
/* Export transaksi dummy                                                     */
/* -------------------------------------------------------------------------- */

// Kolom export, urutan tetap agar file mudah dibandingkan antar seed.
export const EXPORT_COLUMNS = [
  'id',
  'seed',
  'jam',
  'kanal',
  'rekening_asal_dummy',
  'rekening_tujuan_dummy',
  'nominal_rupiah',
  'velocity_per_jam',
  'velocity_per_hari',
  'perangkat_baru',
  'penerima_baru',
  'dana_masuk_keluar_cepat',
  'satu_ke_banyak_rekening',
  'satu_ke_banyak_detik',
  'banyak_ke_satu_rekening',
  'banyak_ke_satu_detik',
  'banyak_ke_banyak_rekening',
  'banyak_ke_banyak_detik',
  'label',
  'pola_fraud',
  'skor_risiko',
  'keputusan',
];

/**
 * Baris export untuk aliran transaksi saat ini: label asli/fraud dibuka,
 * skor dan keputusan dihitung dengan rule yang sedang aktif.
 */
// Nomor rekening dummy deterministik dari seed dan urutan transaksi,
// format 10 digit berawalan 9 agar jelas bukan rekening nasabah sungguhan.
function dummyAccount(seed, index, salt) {
  let h = (seed * 2654435761 + index * 40503 + salt * 65599) >>> 0;
  let digits = '';
  for (let i = 0; i < 9; i += 1) {
    h = (h * 1103515245 + 12345) >>> 0;
    digits += String(h % 10);
  }
  return `9${digits}`;
}

export function buildExportRows(transactions, rules, seed) {
  return transactions.map((tx, index) => {
    const score = riskScore(tx, rules);
    const fraud = tx.label === 'fraud';
    return {
      id: tx.id,
      seed,
      jam: `${String(tx.hour).padStart(2, '0')}.00`,
      kanal: tx.channel,
      rekening_asal_dummy: dummyAccount(seed, index, 1),
      rekening_tujuan_dummy: dummyAccount(seed, index, 2),
      nominal_rupiah: tx.amount,
      velocity_per_jam: tx.velocityPerHour,
      velocity_per_hari: tx.velocityPerDay,
      perangkat_baru: tx.newDevice ? 'YA' : 'TIDAK',
      penerima_baru: tx.beneficiaryNew ? 'YA' : 'TIDAK',
      dana_masuk_keluar_cepat: tx.rapidRoundTrip ? 'YA' : 'TIDAK',
      satu_ke_banyak_rekening: tx.fanOutCount ?? 1,
      satu_ke_banyak_detik: tx.fanOutSeconds ?? 0,
      banyak_ke_satu_rekening: tx.fanInCount ?? 1,
      banyak_ke_satu_detik: tx.fanInSeconds ?? 0,
      banyak_ke_banyak_rekening: tx.fanMeshCount ?? 1,
      banyak_ke_banyak_detik: tx.fanMeshSeconds ?? 0,
      label: fraud ? 'FRAUD' : 'ASLI',
      pola_fraud: fraud ? (PATTERN_LABELS[tx.pattern] || tx.pattern) : '-',
      skor_risiko: score,
      keputusan: score >= rules.minRiskScore ? 'BLOKIR' : 'LOLOS',
    };
  });
}

function csvCell(value) {
  const text = String(value ?? '');
  return /[";\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/**
 * CSV ramah Excel Indonesia: pemisah titik koma dan BOM UTF-8, jadi
 * langsung terbuka rapi per kolom tanpa wizard impor.
 */
export function transactionsToCsv(transactions, rules, seed) {
  const rows = buildExportRows(transactions, rules, seed);
  const lines = [EXPORT_COLUMNS.join(';')];
  for (const row of rows) {
    lines.push(EXPORT_COLUMNS.map((column) => csvCell(row[column])).join(';'));
  }
  return `\uFEFF${lines.join('\r\n')}\r\n`;
}

export function transactionsToJson(transactions, rules, seed) {
  return JSON.stringify(
    {
      seed,
      jumlah_transaksi: transactions.length,
      catatan: 'Dummy sampling FDS Playground, sampling kasus dari rule yang ditentukan pengguna. Rekening asal dan tujuan adalah nomor dummy. Transaksi dummy simulasi. Label ASLI/FRAUD adalah label sebenarnya, skor dan keputusan mengikuti aturan yang sedang aktif saat export.',
      transaksi: buildExportRows(transactions, rules, seed),
    },
    null,
    2,
  );
}
