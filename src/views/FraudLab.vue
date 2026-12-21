<template>
  <div class="sej-page">
    <div class="sej-shell">
      <section class="sej-hero">
        <div>
          <span class="sej-kicker"><i class="fas fa-gamepad"></i>Lab Interaktif Anti-Fraud</span>
          <h1 class="sej-title">Lab Skenario Fraud - Kamu Analisnya</h1>
          <p class="sej-lede">Tabletop exercise untuk analis fraud detection. Insiden berkembang menit demi menit, setiap keputusan membuka konsekuensi berbeda, dan pilihan yang kelihatan aman sering ternyata paling mahal. Tidak ada jawaban yang gratis: yang ada hanya pertukaran antara kerugian dicegah, friksi nasabah, dan waktu.</p>
          <div class="sej-metrics">
            <div class="sej-metric"><label>Skenario</label><strong>{{ scenarios.length }}</strong><span>Mule dini hari, account takeover, QRIS gadungan.</span></div>
            <div class="sej-metric"><label>Keputusan</label><strong>6</strong><span>Titik keputusan bercabang di tiap skenario.</span></div>
            <div class="sej-metric"><label>Skor</label><strong>3 Sisi</strong><span>Kerugian dicegah, friksi nasabah, waktu deteksi.</span></div>
            <div class="sej-metric"><label>Prinsip</label><strong>Urutan Kerja</strong><span>Yang benar di urutan salah tetap kalah.</span></div>
          </div>
        </div>
        <div class="sej-side-stack">
          <div class="sej-side"><label>Cara Main</label><h3>Pilih skenario, ambil keputusan</h3><p>Baca situasi dan sinyalnya, pilih satu dari tiga tindakan, lalu lihat konsekuensinya langsung. Di akhir ada skor dan pembahasan tiap keputusan.</p></div>
          <div class="sej-side"><label>Catatan Penting</label><p>Semua angka dan kejadian adalah simulasi edukatif, bukan data bank mana pun dan bukan pengganti prosedur respons insiden internal.</p></div>
        </div>
      </section>

      <article v-if="!activeScenario" class="sej-panel">
        <div class="sej-head"><h3>Pilih insidenmu</h3><span class="sej-chip">{{ scenarios.length }} skenario</span></div>
        <p class="sej-copy">Tiga pola yang paling sering menguji judgement analis: jaringan penampung, pengambilalihan akun, dan merchant gadungan. Masing-masing bisa dimainkan ulang untuk membandingkan jalur keputusan.</p>
        <div class="sej-cards">
          <button v-for="scenario in scenarios" :key="scenario.id" type="button" class="sej-card" :style="{ '--accent': scenario.accent }" @click="start(scenario)">
            <div class="sej-card-top"><span class="sej-icon"><i class="fas" :class="scenario.icon"></i></span><span>Risiko Rp{{ scenario.totalAtRisk }} juta</span></div>
            <strong>{{ scenario.title }}</strong>
            <p>{{ scenario.summary }}</p>
            <p class="lab-role"><i class="fas fa-user-shield"></i> {{ scenario.role }}</p>
          </button>
        </div>
      </article>

      <template v-else>
        <article class="sej-panel">
          <div class="sej-head">
            <h3>{{ activeScenario.title }}</h3>
            <span class="sej-chip">{{ run.finished ? 'Selesai' : 'Keputusan ' + (run.history.length + 1) + ' dari 6' }}</span>
          </div>
          <div class="lab-timeline" aria-label="Garis waktu insiden">
            <div v-for="(step, idx) in run.history" :key="idx" class="lab-step done">
              <span class="lab-dot"><i class="fas fa-check"></i></span>
              <span class="lab-step-time">{{ step.time }}</span>
              <span class="lab-step-label">{{ step.choiceLabel }}</span>
            </div>
            <div v-if="!run.finished" class="lab-step current">
              <span class="lab-dot"><i class="fas fa-bolt"></i></span>
              <span class="lab-step-time">{{ currentNode.time }}</span>
              <span class="lab-step-label">{{ currentNode.title }}</span>
            </div>
            <div v-else class="lab-step current">
              <span class="lab-dot"><i class="fas fa-flag-checkered"></i></span>
              <span class="lab-step-time">Akhir</span>
              <span class="lab-step-label">{{ currentNode.title }}</span>
            </div>
          </div>
          <div class="lab-scorebar">
            <div><label>Kerugian dicegah</label><strong>Rp{{ liveScore.prevented }} juta</strong></div>
            <div><label>Friksi nasabah</label><strong>{{ liveScore.friction }} poin</strong></div>
            <div><label>Waktu terbuang</label><strong>{{ liveScore.minutes }} menit</strong></div>
            <div><label>Dana berisiko</label><strong>Rp{{ activeScenario.totalAtRisk }} juta</strong></div>
          </div>
        </article>

        <article v-if="lastStep && !run.finished" class="sej-panel lab-feedback">
          <div class="sej-head"><h3>Konsekuensi keputusanmu</h3><span class="sej-chip">{{ lastStep.time }}</span></div>
          <p class="sej-copy"><strong>{{ lastStep.choiceLabel }}.</strong> {{ lastStep.consequence }}</p>
          <div class="sej-note"><span class="sej-label"><i class="fas fa-lightbulb me-1"></i>Pembahasan</span><div class="mt-2">{{ lastStep.lesson }}</div></div>
        </article>

        <article v-if="!run.finished" class="sej-panel">
          <div class="sej-head"><h3>{{ currentNode.time }} - {{ currentNode.title }}</h3><span class="sej-chip">Ambil keputusan</span></div>
          <p class="sej-copy">{{ currentNode.situation }}</p>
          <div class="sej-callout lab-signals">
            <span class="sej-label">Sinyal yang terlihat</span>
            <ul class="sej-plain"><li v-for="(signal, idx) in currentNode.signals" :key="idx">{{ signal }}</li></ul>
          </div>
          <div class="lab-choices">
            <button v-for="choice in currentNode.choices" :key="choice.id" type="button" class="sej-card lab-choice" :style="{ '--accent': activeScenario.accent }" @click="pick(choice.id)">
              <strong>{{ choice.label }}</strong>
              <p>{{ choice.detail }}</p>
            </button>
          </div>
        </article>

        <article v-else class="sej-panel">
          <div class="sej-head"><h3>{{ currentNode.title }}</h3><span class="sej-chip">{{ finalScore.grade }}</span></div>
          <p class="sej-copy">{{ currentNode.summary }}</p>
          <div class="sej-mini-row">
            <div class="sej-mini"><label>Kerugian Dicegah</label><strong>Rp{{ finalScore.prevented }} jt</strong><span>Dari Rp{{ activeScenario.totalAtRisk }} juta yang berisiko, {{ Math.round(finalScore.preventedRatio * 100) }} persen selamat.</span></div>
            <div class="sej-mini"><label>Dana Hilang</label><strong>Rp{{ finalScore.lost }} jt</strong><span>Yang terlanjur bergerak sebelum keputusan berdampak.</span></div>
            <div class="sej-mini"><label>Friksi dan Waktu</label><strong>{{ finalScore.friction }} poin</strong><span>{{ finalScore.minutes }} menit terbuang sepanjang insiden.</span></div>
          </div>
          <div class="sej-head"><h3>Pembahasan tiap keputusan</h3><span class="sej-chip">{{ run.history.length }} keputusan, semua jawaban direview</span></div>
          <p class="sej-copy">Tiap titik keputusan di bawah ini mereview ketiga jawaban yang tersedia, diurutkan dari yang paling benar. Peringkat dihitung dari kerugian yang dicegah, dikurangi biaya friksi nasabah dan waktu yang terbuang. Jawaban paling benar ditandai hijau, pilihanmu ditandai khusus.</p>
          <div class="lab-review">
            <div v-for="(review, idx) in reviews" :key="idx" class="sej-callout lab-review-step">
              <span class="sej-label">Keputusan {{ idx + 1 }} - {{ review.time }} - {{ review.nodeTitle }}</span>
              <p class="sej-copy lab-verdict" :class="{ correct: review.chosenWasBest }">{{ review.verdict }}</p>
              <div class="lab-review-choices">
                <div v-for="choice in review.choices" :key="choice.id" class="lab-review-choice-card" :class="{ best: choice.isBest, chosen: choice.chosen }">
                  <div class="lab-review-choice-head">
                    <strong>{{ choice.rank }}. {{ choice.label }}</strong>
                    <span class="lab-rank" :class="{ best: choice.isBest }">{{ choice.rankLabel }}</span>
                    <span v-if="choice.chosen" class="lab-rank chosen">Pilihanmu</span>
                  </div>
                  <p class="sej-copy"><strong>Akibatnya:</strong> {{ choice.consequence }}</p>
                  <p class="sej-copy"><strong>Kenapa peringkatnya di sini:</strong> {{ choice.lesson }}</p>
                  <span class="sej-pill">Dicegah Rp{{ choice.score.prevented }} jt</span>
                  <span class="sej-pill">Friksi {{ choice.score.friction }}</span>
                  <span class="sej-pill">{{ choice.score.minutes }} menit</span>
                </div>
              </div>
            </div>
          </div>
          <div class="sej-note lab-topics">
            <span class="sej-label">Pelajari lebih dalam di modul Anti-Fraud</span>
            <div class="lab-topic-links">
              <router-link v-for="topic in activeScenario.topics" :key="topic.id" :to="{ path: '/anti-fraud', query: { q: topic.id, from: 'search' } }" class="sej-pill lab-topic-link">{{ topic.id }} {{ topic.label }}</router-link>
            </div>
          </div>
          <div class="lab-actions">
            <button type="button" class="btn btn-primary" @click="start(activeScenario)"><i class="fas fa-rotate-right me-1"></i>Main lagi skenario ini</button>
            <button type="button" class="btn btn-outline-secondary" @click="reset">Ganti skenario</button>
            <router-link to="/anti-fraud" class="btn btn-outline-secondary">Kembali ke modul Anti-Fraud</router-link>
          </div>
        </article>

        <div v-if="!run.finished" class="lab-actions">
          <button type="button" class="btn btn-outline-secondary" @click="reset">Keluar dan ganti skenario</button>
        </div>
      </template>
    </div>
  </div>
</template>

<script>
import { fraudScenarios } from '../data/fraudScenarios';
import { createRun, choose, scoreRun, getNode, reviewRun } from '../services/scenarioEngine';

export default {
  name: 'FraudLab',
  data() {
    return {
      scenarios: fraudScenarios,
      activeScenario: null,
      run: null,
    };
  },
  computed: {
    currentNode() {
      return this.activeScenario && this.run ? getNode(this.activeScenario, this.run.currentNodeId) : null;
    },
    lastStep() {
      return this.run && this.run.history.length ? this.run.history[this.run.history.length - 1] : null;
    },
    liveScore() {
      return this.activeScenario && this.run
        ? scoreRun(this.activeScenario, this.run)
        : { prevented: 0, friction: 0, minutes: 0 };
    },
    finalScore() {
      return this.liveScore;
    },
    reviews() {
      return this.activeScenario && this.run ? reviewRun(this.activeScenario, this.run) : [];
    },
  },
  methods: {
    start(scenario) {
      this.activeScenario = scenario;
      this.run = createRun(scenario);
      this.scrollTop();
    },
    pick(choiceId) {
      this.run = choose(this.activeScenario, this.run, choiceId);
      this.scrollTop();
    },
    reset() {
      this.activeScenario = null;
      this.run = null;
      this.scrollTop();
    },
    scrollTop() {
      this.$nextTick(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
    },
  },
};
</script>

<style scoped>
.sej-page{--ink:#14263b;--muted:#5c6776;--line:rgba(20,38,59,.1);--shell:linear-gradient(180deg,#f6f1e8 0%,#edf5f4 100%);color:var(--ink);padding:.25rem;border-radius:32px;background:var(--shell)}
.sej-shell{display:grid;gap:1rem}
.sej-hero{display:grid;grid-template-columns:1.55fr .9fr;gap:1.2rem;align-items:stretch;min-height:368px;padding:1.45rem;border-radius:28px;overflow:hidden;position:relative;background:radial-gradient(circle at top right,rgba(247,208,156,.86),transparent 30%),radial-gradient(circle at bottom left,rgba(155,214,205,.68),transparent 28%),linear-gradient(135deg,#17324d 0%,#1f4d6f 48%,#f2e0bf 100%);box-shadow:0 20px 44px rgba(15,23,42,.09)}
.sej-hero>*{position:relative;z-index:1}
.sej-kicker{display:inline-flex;align-items:center;gap:.45rem;padding:.35rem .7rem;border-radius:999px;background:rgba(255,250,242,.18);color:rgba(255,250,242,.92);font-size:.75rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em}
.sej-title{margin:1rem 0 .7rem;color:#fffaf2;font-size:clamp(2rem,3.8vw,3rem);font-weight:800;line-height:1.04}
.sej-lede{margin:0;max-width:700px;color:rgba(255,250,242,.82);line-height:1.7}
.sej-metrics{display:grid;grid-template-columns:repeat(4,1fr);gap:.65rem;margin-top:1.1rem}
.sej-metric,.sej-side,.sej-panel,.sej-mini{border:1px solid var(--line);background:linear-gradient(180deg,rgba(255,251,245,.98) 0%,rgba(246,251,252,.98) 100%);box-shadow:0 14px 28px rgba(15,23,42,.05)}
.sej-metric{padding:.68rem .74rem;border-radius:16px;background:rgba(255,250,242,.12);border-color:rgba(255,255,255,.18);min-height:96px;display:flex;flex-direction:column;justify-content:flex-start}
.sej-metric label,.sej-side label,.sej-mini label,.sej-label{display:block;font-size:.72rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em}
.sej-metric label{color:rgba(255,250,242,.7);margin-bottom:.35rem}
.sej-metric strong{display:block;color:#fffaf2;font-size:1.5rem;font-weight:800;line-height:1}
.sej-metric span{display:block;margin-top:.34rem;color:rgba(255,250,242,.72);font-size:.76rem}
.sej-side-stack{display:grid;gap:.85rem}
.sej-side{padding:.8rem .86rem;border-radius:18px;background:rgba(255,250,242,.78);border-color:rgba(255,255,255,.24);min-height:142px}
.sej-side label{color:var(--muted);margin-bottom:.4rem}
.sej-side h3{margin:0;font-size:1rem;font-weight:800}
.sej-side p{margin:.55rem 0 0;color:var(--muted);line-height:1.55;font-size:.84rem}
.sej-panel{padding:1rem;border-radius:20px}
.sej-head{display:flex;align-items:center;justify-content:space-between;gap:.85rem;margin-bottom:.7rem}
.sej-head h3{margin:0;font-size:.98rem;font-weight:800}
.sej-chip,.sej-pill{display:inline-flex;align-items:center;gap:.3rem;padding:.24rem .52rem;border-radius:999px;font-size:.7rem;font-weight:700;line-height:1.2;background:rgba(20,38,59,.08);color:var(--ink)}
.sej-copy{margin:0 0 .85rem;color:var(--muted);line-height:1.6;font-size:.84rem}
.sej-cards{display:grid;gap:.65rem;grid-template-columns:repeat(3,1fr)}
.sej-card{display:block;width:100%;padding:.76rem .8rem;border-radius:16px;border:1px solid var(--line);background:rgba(255,255,255,.75);text-align:left;cursor:pointer;transition:border-color .15s ease,transform .15s ease,box-shadow .15s ease}
.sej-card:hover{transform:translateY(-1px);border-color:var(--accent,rgba(20,78,114,.3));box-shadow:0 12px 22px rgba(20,78,114,.1)}
.sej-card-top{display:flex;align-items:center;justify-content:space-between;gap:.55rem;color:var(--muted);font-size:.64rem;text-transform:uppercase;letter-spacing:.06em;font-weight:700}
.sej-icon{width:1.9rem;height:1.9rem;display:inline-flex;align-items:center;justify-content:center;border-radius:12px;background:rgba(20,78,114,.12);color:var(--accent);font-size:.8rem}
.sej-card strong{display:block;margin-top:.42rem;font-size:.86rem;font-weight:800}
.sej-card p{margin:.22rem 0 0;color:var(--muted);font-size:.72rem;line-height:1.4}
.lab-role{margin-top:.5rem !important;font-weight:700;color:var(--accent) !important}
.sej-mini-row{display:grid;grid-template-columns:repeat(3,1fr);gap:.65rem;margin-bottom:.8rem}
.sej-mini{padding:.72rem .78rem;border-radius:16px}
.sej-mini label{color:var(--muted)}
.sej-mini strong{display:block;margin-top:.2rem;font-size:1.08rem;font-weight:800;color:#144e72}
.sej-mini span{display:block;margin-top:.14rem;color:var(--muted);font-size:.72rem;line-height:1.4}
.sej-callout,.sej-note{padding:.76rem .84rem;border-radius:16px;border:1px solid var(--line);line-height:1.62}
.sej-callout{background:rgba(255,255,255,.75)}
.sej-note{background:rgba(238,245,245,.84)}
.sej-plain{margin:.15rem 0 0;padding-left:1rem;color:var(--muted);font-size:.78rem;line-height:1.6}
.lab-timeline{display:grid;gap:.45rem;margin-bottom:.85rem}
.lab-step{display:grid;grid-template-columns:auto 3.4rem 1fr;gap:.6rem;align-items:center;padding:.45rem .6rem;border-radius:12px;background:rgba(255,255,255,.55);font-size:.8rem}
.lab-step.current{border:1px solid rgba(20,78,114,.25);background:rgba(238,245,245,.9);font-weight:700}
.lab-dot{width:1.6rem;height:1.6rem;display:inline-flex;align-items:center;justify-content:center;border-radius:999px;background:rgba(20,78,114,.12);font-size:.65rem}
.lab-step.done .lab-dot{background:#0f766e;color:#fff}
.lab-step-time{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-weight:800}
.lab-step-label{color:var(--muted)}
.lab-step.current .lab-step-label{color:var(--ink)}
.lab-review{display:grid;gap:1rem}
.lab-verdict{font-weight:700}
.lab-verdict.correct{color:#15803d}
.lab-review-choices{display:grid;gap:.65rem;margin-top:.65rem}
.lab-review-choice-card{display:block;padding:.76rem .8rem;border-radius:16px;border:1px solid var(--line);background:rgba(255,255,255,.75)}
.lab-review-choice-card.best{border:2px solid rgba(21,128,61,.65);background:rgba(240,253,244,.85)}
.lab-review-choice-card.chosen:not(.best){border:2px solid rgba(220,38,38,.55)}
.lab-review-choice-head{display:flex;flex-wrap:wrap;align-items:center;gap:.45rem;margin-bottom:.4rem}
.lab-rank{font-size:.62rem;font-weight:800;text-transform:uppercase;letter-spacing:.04em;border-radius:999px;padding:.14rem .5rem;background:rgba(20,38,59,.08);color:var(--muted)}
.lab-rank.best{background:rgba(21,128,61,.14);color:#15803d}
.lab-rank.chosen{background:rgba(220,38,38,.12);color:#b91c1c}
.lab-scorebar{display:grid;grid-template-columns:repeat(4,1fr);gap:.65rem}
.lab-scorebar>div{padding:.6rem .7rem;border-radius:14px;background:rgba(20,38,59,.05)}
.lab-scorebar label{display:block;font-size:.68rem;font-weight:700;text-transform:uppercase;letter-spacing:.07em;color:var(--muted)}
.lab-scorebar strong{display:block;margin-top:.15rem;font-size:.95rem;font-weight:800}
.lab-signals{margin-bottom:.85rem}
.lab-choices{display:grid;gap:.65rem}
.lab-choice{padding:1rem}
.lab-choice strong{margin-top:0;font-size:.95rem}
.lab-choice p{font-size:.8rem}
.lab-review{display:grid;gap:.65rem;margin-bottom:.85rem}
.lab-review-choice{margin-top:.4rem}
.lab-review .sej-pill{margin-right:.35rem}
.lab-topics{margin-bottom:.85rem}
.lab-topic-links{display:flex;flex-wrap:wrap;gap:.45rem;margin-top:.5rem}
.lab-topic-link{text-decoration:none}
.lab-actions{display:flex;flex-wrap:wrap;gap:.6rem}
@media (max-width:1199.98px){.sej-hero{min-height:auto}.sej-hero,.sej-metrics,.sej-mini-row,.sej-cards{grid-template-columns:1fr}.lab-scorebar{grid-template-columns:repeat(2,1fr)}}
@media (max-width:767.98px){.sej-hero,.sej-panel{padding:1.2rem;border-radius:22px}.lab-step{grid-template-columns:auto 3rem 1fr}.lab-actions .btn{flex:1 1 100%}}
[data-bs-theme="dark"] .sej-page{--ink:#f8fafc;--muted:#94a3b8;--line:rgba(255,255,255,.1);--shell:linear-gradient(180deg,#0f172a 0%,#1e293b 100%)}
[data-bs-theme="dark"] .sej-panel,[data-bs-theme="dark"] .sej-mini,[data-bs-theme="dark"] .sej-side{background:rgba(30,41,59,0.5);border-color:rgba(255,255,255,0.1)}
[data-bs-theme="dark"] .sej-card{background:rgba(30,41,59,0.6);border-color:rgba(255,255,255,0.1)}
[data-bs-theme="dark"] .sej-chip,[data-bs-theme="dark"] .sej-pill{background:rgba(255,255,255,0.1)}
[data-bs-theme="dark"] .sej-callout{background:rgba(30,41,59,0.4)}
[data-bs-theme="dark"] .sej-note{background:rgba(30,41,59,0.7)}
[data-bs-theme="dark"] .lab-step{background:rgba(30,41,59,0.5)}
[data-bs-theme="dark"] .lab-step.current{background:rgba(30,41,59,0.9)}
[data-bs-theme="dark"] .lab-scorebar>div{background:rgba(255,255,255,0.06)}
[data-bs-theme="dark"] .sej-mini strong{color:#48cae4}
</style>
