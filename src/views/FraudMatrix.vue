<template>
  <div class="sej-page">
    <div v-if="loading" class="skeleton-shell" aria-hidden="true" aria-label="Loading...">
      <div class="skeleton-hero">
        <div class="skeleton-block" style="height:2rem;width:55%;border-radius:8px;"></div>
        <div class="skeleton-block" style="height:1rem;width:90%;border-radius:6px;margin-top:0.75rem;"></div>
        <div class="skeleton-block" style="height:1rem;width:75%;border-radius:6px;margin-top:0.4rem;"></div>
      </div>
    </div>
    <div v-else-if="error" class="error-state">
      <div class="error-message">
        <i class="fas fa-exclamation-triangle"></i>
        <h3>Gagal memuat data</h3>
        <p>{{ error }}</p>
        <button @click="retryLoad" class="btn btn-primary">Coba lagi</button>
      </div>
    </div>
    <div v-else class="sej-shell">
      <section class="sej-hero">
        <div>
          <span class="sej-kicker"><i class="fas fa-chess-knight"></i>Modul Praktik Perbankan</span>
          <h1 class="sej-title">Matriks Taktik Fraud</h1>
          <p class="sej-lede">Fraud perbankan bukan kejadian tunggal, melainkan rantai: pelaku mengintai, membujuk, mengambil alih, mengeksekusi, menampung, menghindari deteksi, lalu mencairkan. Matriks ini memetakan rantai itu seperti peta ATT&amp;CK, supaya analis, auditor, dan manajemen membaca serangan dengan bahasa yang sama. Klik teknik untuk membaca cara kerja, sinyal, red flag, dan kontrol penangkalnya.</p>
          <div class="sej-metrics">
            <div class="sej-metric"><label>Taktik</label><strong>{{ tactics.length }}</strong><span>Tahap rantai serangan fraud dari hulu ke hilir.</span></div>
            <div class="sej-metric"><label>Teknik</label><strong>{{ techniques.length }}</strong><span>Cara konkret yang dipakai pelaku di tiap tahap.</span></div>
            <div class="sej-metric"><label>Pola Fraud</label><strong>{{ patterns.length }}</strong><span>Filter pola untuk menyorot teknik yang terkait.</span></div>
            <div class="sej-metric"><label>Prinsip</label><strong>Putus Rantainya</strong><span>Fraud gagal bila satu tahap saja berhasil dicegat.</span></div>
          </div>
        </div>
        <div class="sej-side-stack">
          <div class="sej-side"><label>Cara Membaca</label><h3>Baca dari kiri ke kanan</h3><p>Kolom adalah tahap serangan, kartu di dalamnya adalah teknik. Pilih filter pola untuk melihat jalur yang biasa ditempuh satu modus, lalu klik teknik untuk detail dan kontrol penangkalnya.</p></div>
          <div class="sej-side"><label>Catatan Penting</label><p>Matriks ini ringkasan edukatif dan interpretasi praktik, bukan teks regulasi resmi dan bukan pengganti kebijakan anti-fraud internal bank. Kontrol dirujuk secara umum ke kerangka yang ada di situs ini.</p></div>
        </div>
      </section>

      <article class="sej-panel">
        <div class="sej-head"><h3>Filter pola fraud dan pencarian</h3><span class="sej-chip">{{ highlightedCount }} teknik tersorot</span></div>
        <div class="sej-pillar-grid">
          <button type="button" class="sej-pillar" :class="{ active: activePattern === '' }" @click="activePattern = ''"><strong>Semua Pola</strong><span>{{ techniques.length }} teknik</span></button>
          <button v-for="pattern in patterns" :key="pattern.key" type="button" class="sej-pillar" :class="{ active: activePattern === pattern.key }" @click="togglePattern(pattern.key)"><strong>{{ pattern.label }}</strong><span>{{ patternCount(pattern.key) }} teknik terkait</span></button>
        </div>
        <div class="sej-form">
          <div><label for="techniqueSearch">Cari teknik</label><input id="techniqueSearch" v-model="techniqueSearch" type="search" class="form-control" placeholder="Cari ID, nama teknik, sinyal, atau kata kunci"></div>
          <button type="button" class="btn btn-outline-secondary" @click="resetFilters">Atur ulang filter</button>
        </div>
        <p v-if="activePattern" class="sej-copy mt-3 mb-0">Teknik yang terkait pola <strong>{{ patternLabel(activePattern) }}</strong> disorot penuh, teknik lain diredupkan agar jalurnya terbaca. Topik polanya bisa dibaca di <router-link :to="patternTopicLink(activePattern)">modul Anti-Fraud</router-link>.</p>
      </article>

      <article class="sej-panel">
        <div class="sej-head"><h3>Rantai taktik dan teknik fraud</h3><span class="sej-chip">{{ visibleCount }} teknik tampil</span></div>
        <p class="sej-copy">Baca dari kiri ke kanan mengikuti perjalanan serangan: tahap 1 pengintaian sampai tahap 7 pencairan. Tiap kolom satu tahap, kartu di bawahnya teknik yang dipakai pada tahap itu. Klik kartu untuk cara kerja, red flag, dan kontrol penangkalnya.</p>
        <p v-if="activePattern" class="sej-copy"><span class="mtx-legend matched"></span> Kartu berbingkai merah tebal adalah teknik yang dipakai pola <strong>{{ patternLabel(activePattern) }}</strong>. <span class="mtx-legend dimmed"></span> Kartu pucat bukan bagian pola itu, tetap bisa diklik. Pilih <strong>Semua Pola</strong> untuk melihat semuanya sama terang.</p>
        <p v-else class="sej-copy">Semua teknik tampil sama terang. Pilih satu pola fraud di atas untuk menyorot jalur teknik yang biasa ditempuh modus tersebut.</p>
        <div class="mtx-scroll">
          <div class="mtx-grid" :style="{ '--mtx-cols': tactics.length }">
            <section v-for="(tactic, tacticIndex) in tactics" :key="tactic.key" class="mtx-col" :style="{ '--accent': tactic.color }">
              <header class="mtx-col-head">
                <span class="mtx-step">Tahap {{ tacticIndex + 1 }} dari {{ tactics.length }}{{ tacticIndex < tactics.length - 1 ? ' →' : '' }}</span>
                <span class="sej-icon"><i :class="'fas ' + tactic.icon"></i></span>
                <strong>{{ tactic.label }}</strong>
                <span>{{ tactic.summary }}</span>
              </header>
              <div class="mtx-cells">
                <button
                  v-for="tech in techniquesOf(tactic.key)"
                  :key="tech.id"
                  type="button"
                  class="mtx-cell"
                  :class="{ active: activeTechniqueId === tech.id, dimmed: isDimmed(tech), matched: isMatched(tech) }"
                  :data-search-id="tech.id"
                  @click="activeTechniqueId = tech.id"
                >
                  <span class="mtx-cell-top"><span class="mtx-code">{{ tech.id }}</span><span v-if="isMatched(tech)" class="mtx-badge">dipakai pola ini</span></span>
                  <strong>{{ tech.title }}</strong>
                  <span class="mtx-cell-patterns">{{ tech.patterns.map(patternLabel).join(', ') }}</span>
                </button>
                <div v-if="techniquesOf(tactic.key).length === 0" class="sej-empty">Tidak ada teknik yang cocok dengan pencarian.</div>
              </div>
            </section>
          </div>
        </div>
        <p class="sej-copy mt-3 mb-0">Tulisan kecil di bawah nama teknik adalah pola fraud yang memakai teknik tersebut. Di layar sempit matriks berubah menjadi daftar per tahap agar tetap terbaca tanpa teks bertumpuk.</p>
      </article>

      <article v-if="activeTechnique" class="sej-panel sej-inspector">
        <div class="sej-inspector-head">
          <small>Detail Teknik</small>
          <strong>{{ activeTechnique.id }} - {{ tacticLabel(activeTechnique.tactic) }}</strong>
          <span>{{ activeTechnique.title }}</span>
        </div>
        <div class="sej-inspector-body">
          <div class="sej-meta">
            <span v-for="p in activeTechnique.patterns" :key="p">{{ patternLabel(p) }}</span>
          </div>
          <div class="mtx-detail-grid">
            <div class="sej-callout"><span class="sej-label">Cara Kerja</span><RequirementSummary :text="activeTechnique.summary" empty-text="-" /></div>
            <div class="sej-callout"><span class="sej-label">Sinyal yang Terlihat Sistem</span><ul class="sej-plain"><li v-for="(item, idx) in activeTechnique.signals" :key="idx">{{ item }}</li></ul></div>
            <div class="sej-note"><span class="sej-label"><i class="fas fa-flag me-1"></i>Red Flag untuk Analis</span><ul class="sej-plain"><li v-for="(item, idx) in activeTechnique.red_flags" :key="idx">{{ item }}</li></ul></div>
            <div class="sej-callout">
              <span class="sej-label">Pola dan Topik Terkait</span>
              <div class="sej-bars mt-2">
                <router-link v-for="topic in activeTechnique.related_topics" :key="topic" :to="{ path: '/anti-fraud', query: { q: topic, from: 'search' } }" class="sej-bar"><span><strong>{{ topicLabel(topic) }}</strong><em>Baca topik ini di modul Anti-Fraud.</em></span><span class="sej-num"><i class="fas fa-arrow-right"></i></span></router-link>
              </div>
            </div>
          </div>
          <div class="sej-callout">
            <span class="sej-label">Kontrol Penangkal, Rujukan Umum</span>
            <p class="sej-copy mt-2">Dirujuk secara umum ke kerangka yang ada di situs ini, tanpa mengarang nomor pasal. Klik untuk membuka halaman kerangkanya.</p>
            <div class="sej-bars">
              <router-link v-for="fw in activeTechnique.frameworks" :key="fw.route + fw.label" :to="fw.route" class="sej-bar"><span><strong>{{ fw.label }}</strong><em>{{ fw.note }}</em></span><span class="sej-num"><i class="fas fa-arrow-right"></i></span></router-link>
            </div>
          </div>
          <div class="sej-note">Disclaimer: seluruh isi matriks ini ringkasan edukatif dan interpretasi praktik. Bukan teks regulasi resmi, bukan pengganti kebijakan anti-fraud internal, dan bukan nasihat hukum. Kembali ke <router-link to="/anti-fraud">modul Anti-Fraud &amp; Fraud Detection</router-link> untuk anatomi FDS, rule vs model, dan metrik yang sehat.</div>
        </div>
      </article>
    </div>
  </div>
</template>

<script>
import searchDeepLink from '../mixins/searchDeepLink';

export default {
  name: 'FraudMatrix',
  mixins: [searchDeepLink],
  data() {
    return {
      loading: true,
      error: null,
      tactics: [],
      patterns: [],
      techniques: [],
      topicLabels: {
        'PF.01': 'PF.01 Social Engineering dan Phishing',
        'PF.02': 'PF.02 Account Takeover',
        'PF.03': 'PF.03 Mule Account',
        'PF.04': 'PF.04 SIM Swap',
        'PF.05': 'PF.05 QRIS Fraud',
        'PF.06': 'PF.06 Card-Not-Present',
        'PF.07': 'PF.07 Insider',
        'FDS.01': 'FDS.01 Ingest Transaksi',
        'FDS.02': 'FDS.02 Rule Engine',
        'FDS.03': 'FDS.03 Model ML',
        'FDS.04': 'FDS.04 Case Management',
        'OP.01': 'OP.01 Respons dan Eskalasi',
        'OP.02': 'OP.02 Metrik yang Sehat',
      },
      activePattern: '',
      techniqueSearch: '',
      activeTechniqueId: null,
    };
  },
  computed: {
    activeTechnique() {
      return this.techniques.find(t => t.id === this.activeTechniqueId) || null;
    },
    visibleTechniques() {
      const query = (this.techniqueSearch || '').trim().toLowerCase();
      if (!query) return this.techniques;
      return this.techniques.filter(tech => [
        tech.id,
        tech.title,
        tech.summary,
        this.tacticLabel(tech.tactic),
        (tech.signals || []).join(' '),
        (tech.red_flags || []).join(' '),
        (tech.patterns || []).map(p => this.patternLabel(p)).join(' '),
      ].join(' ').toLowerCase().includes(query));
    },
    visibleCount() {
      return this.visibleTechniques.length;
    },
    highlightedCount() {
      if (!this.activePattern) return this.visibleCount;
      return this.visibleTechniques.filter(t => (t.patterns || []).includes(this.activePattern)).length;
    },
  },
  methods: {
    tacticLabel(key) {
      return this.tactics.find(t => t.key === key)?.label || key || '-';
    },
    patternLabel(key) {
      return this.patterns.find(p => p.key === key)?.label || key;
    },
    patternCount(key) {
      return this.techniques.filter(t => (t.patterns || []).includes(key)).length;
    },
    patternTopicLink(key) {
      const pattern = this.patterns.find(p => p.key === key);
      return pattern ? { path: '/anti-fraud', query: { q: pattern.topic_id, from: 'search' } } : '/anti-fraud';
    },
    topicLabel(id) {
      return this.topicLabels[id] || id;
    },
    techniquesOf(tacticKey) {
      return this.visibleTechniques.filter(t => t.tactic === tacticKey);
    },
    isMatched(tech) {
      return Boolean(this.activePattern) && (tech.patterns || []).includes(this.activePattern);
    },
    isDimmed(tech) {
      return Boolean(this.activePattern) && !(tech.patterns || []).includes(this.activePattern);
    },
    togglePattern(key) {
      this.activePattern = this.activePattern === key ? '' : key;
    },
    resetFilters() {
      this.activePattern = '';
      this.techniqueSearch = '';
    },
    retryLoad() { this.loadData(); },
    async loadData() {
      try {
        this.loading = true;
        this.error = null;
        const res = await fetch(`/data/fraud_matrix.json?t=${new Date().getTime()}`);
        if (!res.ok) throw new Error(`Gagal memuat data matriks fraud: HTTP ${res.status}`);
        const data = await res.json();
        this.tactics = Array.isArray(data?.tactics) ? data.tactics : [];
        this.patterns = Array.isArray(data?.patterns) ? data.patterns : [];
        this.techniques = Array.isArray(data?.techniques) ? data.techniques : [];
        if (this.techniques.length > 0) this.activeTechniqueId = this.techniques[0].id;
      } catch (error) {
        console.error('Error loading fraud matrix data:', error);
        this.error = error.message || 'Gagal memuat data';
      } finally {
        this.loading = false;
        this.searchDeepLinkAfterDataLoaded();
      }
    },
  },
  mounted() {
    this.loadData();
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
.sej-metric label,.sej-side label,.sej-mini label,.sej-form label,.sej-inspector small,.sej-label{display:block;font-size:.72rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em}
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
.sej-chip,.sej-pill,.sej-meta span{display:inline-flex;align-items:center;gap:.3rem;padding:.24rem .52rem;border-radius:999px;font-size:.7rem;font-weight:700;line-height:1.2}
.sej-chip{background:rgba(20,38,59,.08);color:var(--ink)}
.sej-copy{margin:0 0 .85rem;color:var(--muted);line-height:1.6;font-size:.84rem}
.sej-pillar-grid{display:flex;flex-wrap:wrap;gap:.55rem;margin-bottom:.8rem}
.sej-pillar{flex:1 1 auto;display:block;padding:.62rem .68rem;border-radius:16px;border:1px solid var(--line);background:rgba(255,255,255,.75);text-align:left;cursor:pointer}
.sej-pillar.active{border-color:rgba(20,78,114,.24);background:rgba(238,245,245,.72);box-shadow:0 12px 24px rgba(20,78,114,.08)}
.sej-pillar strong{display:block;font-size:.82rem;font-weight:800;color:#144e72}
.sej-pillar span{display:block;margin-top:.12rem;color:var(--muted);font-size:.74rem}
.sej-form{display:flex;gap:.75rem;align-items:flex-end}
.sej-form > div { flex: 1; }
.sej-form label{margin-bottom:.3rem;color:var(--muted)}
.sej-bars{display:grid;gap:.65rem}
.sej-bar{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:.68rem;align-items:center;padding:.62rem .72rem;border-radius:16px;border:1px solid transparent;background:rgba(255,255,255,.55);text-align:left;cursor:pointer;transition:border-color .15s ease,transform .15s ease,box-shadow .15s ease}
.sej-bar:hover{transform:translateY(-1px);border-color:rgba(20,78,114,.22);box-shadow:0 12px 22px rgba(20,78,114,.08)}
.sej-bar strong{display:block;font-size:.86rem}
.sej-bar em{display:block;margin-top:.12rem;color:var(--muted);font-size:.74rem;font-style:normal}
.sej-num{min-width:2.2rem;text-align:right;font-weight:800}
a.sej-bar{text-decoration:none;color:inherit}
.sej-icon{width:1.9rem;height:1.9rem;display:inline-flex;align-items:center;justify-content:center;border-radius:12px;background:rgba(20,78,114,.12);color:var(--accent);font-size:.8rem}
.sej-inspector{position:relative}
.sej-inspector-head{padding-bottom:.85rem;border-bottom:1px solid var(--line)}
.sej-inspector-head strong{display:block;margin-top:.35rem;font-size:1rem;font-weight:800;color:#0f766e}
.sej-inspector-head span{display:block;margin-top:.28rem;font-size:.9rem;font-weight:800;line-height:1.4}
.sej-inspector-body{display:grid;gap:.75rem;padding-top:.85rem;align-content:start}
.sej-meta{display:flex;flex-wrap:wrap;gap:.45rem}
.sej-meta span{background:rgba(20,38,59,.06);color:var(--ink);font-size:.72rem}
.sej-callout,.sej-note{padding:.76rem .84rem;border-radius:16px;border:1px solid var(--line);line-height:1.62}
.sej-callout{background:rgba(255,255,255,.75)}
.sej-note{background:rgba(238,245,245,.84)}
.sej-plain{margin:.15rem 0 0;padding-left:1rem;color:var(--muted);font-size:.78rem;line-height:1.6}
.sej-plain li{margin-bottom:.16rem}
.sej-empty{padding:.9rem;border-radius:16px;border:1px dashed rgba(20,38,59,.18);background:rgba(255,255,255,.6);color:var(--muted);text-align:center;line-height:1.55}
.mtx-scroll{overflow-x:auto;padding-bottom:.35rem;-webkit-overflow-scrolling:touch}
.mtx-grid{display:grid;grid-template-columns:repeat(var(--mtx-cols,7),minmax(168px,1fr));gap:.65rem;min-width:1180px;align-items:start}
.mtx-col{display:grid;gap:.55rem;align-content:start}
.mtx-col-head{display:block;padding:.68rem .72rem;border-radius:16px;border:1px solid var(--line);border-top:.28rem solid var(--accent);background:rgba(255,255,255,.78)}
.mtx-col-head strong{display:block;margin-top:.42rem;font-size:.86rem;font-weight:800;line-height:1.3}
.mtx-col-head span:last-child{display:block;margin-top:.24rem;color:var(--muted);font-size:.72rem;line-height:1.45}
.mtx-cells{display:grid;gap:.55rem}
.mtx-cell{display:block;width:100%;padding:.66rem .7rem;border-radius:14px;border:1px solid var(--line);border-left:.28rem solid var(--accent);background:rgba(255,255,255,.82);text-align:left;cursor:pointer;transition:opacity .15s ease,border-color .15s ease,box-shadow .15s ease}
.mtx-cell:hover{border-color:rgba(20,78,114,.28);box-shadow:0 10px 20px rgba(20,78,114,.08)}
.mtx-cell.active{border-color:rgba(15,118,110,.45);background:rgba(238,245,245,.85);box-shadow:0 12px 24px rgba(15,118,110,.12)}
.mtx-cell.matched{border:2px solid rgba(220,38,38,.75);box-shadow:0 10px 20px rgba(220,38,38,.14)}
.mtx-cell.dimmed{opacity:.58}
.mtx-cell-top{display:flex;align-items:center;justify-content:space-between;gap:.5rem}
.mtx-code{font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,"Courier New",monospace;font-size:.72rem;font-weight:800;color:var(--accent)}
.mtx-badge{font-size:.6rem;font-weight:800;text-transform:uppercase;letter-spacing:.04em;color:#b91c1c;background:rgba(220,38,38,.1);border-radius:999px;padding:.12rem .45rem;white-space:nowrap}
.mtx-step{display:block;margin-bottom:.45rem;font-size:.64rem;font-weight:800;text-transform:uppercase;letter-spacing:.06em;color:var(--accent)}
.mtx-legend{display:inline-block;width:.85rem;height:.85rem;border-radius:.25rem;vertical-align:-.12rem;margin-right:.3rem;background:rgba(255,255,255,.9)}
.mtx-legend.matched{border:2px solid rgba(220,38,38,.75)}
.mtx-legend.dimmed{border:1px solid var(--line);opacity:.45}
.mtx-cell strong{display:block;margin-top:.34rem;font-size:.82rem;font-weight:800;line-height:1.35;color:var(--ink)}
.mtx-cell-patterns{display:block;margin-top:.3rem;color:var(--muted);font-size:.68rem;line-height:1.4}
.mtx-detail-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:.75rem}

.loading-state,.error-state{display:flex;align-items:center;justify-content:center;min-height:400px}
.loading-spinner,.error-message{text-align:center;padding:2rem;border-radius:20px;background:rgba(255,251,245,.98)}
.error-message p{margin-top:.5rem;color:var(--muted)}

@media (max-width:1440px){.sej-hero{min-height:280px;padding:1.25rem}.sej-title{font-size:clamp(1.8rem,3.2vw,2.5rem);margin:.8rem 0 .5rem}.sej-metric{min-height:80px;padding:.55rem .65rem}.sej-metric strong{font-size:1.35rem}}
@media (max-width:1199.98px){.sej-hero,.sej-metric,.sej-side{min-height:auto}.sej-hero,.sej-metrics{grid-template-columns:1fr}}
@media (max-width:991.98px){.mtx-detail-grid{grid-template-columns:1fr}}
@media (max-width:767.98px){
  .sej-hero,.sej-panel{padding:1.2rem;border-radius:22px}
  .sej-form{flex-direction:column;align-items:stretch}
  .mtx-scroll{overflow-x:visible}
  .mtx-grid{grid-template-columns:1fr;min-width:0}
  .mtx-col-head strong{font-size:.94rem}
  .mtx-cell strong{font-size:.88rem}
}

[data-bs-theme="dark"] .sej-page{--ink:#f8fafc;--muted:#94a3b8;--line:rgba(255,255,255,.1);--shell:linear-gradient(180deg,#0f172a 0%,#1e293b 100%)}
[data-bs-theme="dark"] .sej-metric,[data-bs-theme="dark"] .sej-side,[data-bs-theme="dark"] .sej-panel{background:rgba(30,41,59,0.5);border-color:rgba(255,255,255,0.1)}
[data-bs-theme="dark"] .sej-icon{background:rgba(255,255,255,0.1)}
[data-bs-theme="dark"] .sej-pillar,[data-bs-theme="dark"] .mtx-col-head,[data-bs-theme="dark"] .mtx-cell{background:rgba(30,41,59,0.6);border-color:rgba(255,255,255,0.1)}
[data-bs-theme="dark"] .sej-pillar.active,[data-bs-theme="dark"] .mtx-cell.active{background:rgba(30,41,59,0.9);border-color:var(--accent,#48cae4)}
[data-bs-theme="dark"] .sej-pillar strong,[data-bs-theme="dark"] .sej-inspector-head strong{color:var(--accent,#48cae4)}
[data-bs-theme="dark"] .sej-chip,[data-bs-theme="dark"] .sej-meta span{background:rgba(255,255,255,0.1)}
[data-bs-theme="dark"] .sej-callout{background:rgba(30,41,59,0.4)}
[data-bs-theme="dark"] .sej-note{background:rgba(30,41,59,0.7);border-color:var(--accent,#48cae4)}
[data-bs-theme="dark"] .sej-empty{background:rgba(30,41,59,0.3);border-color:rgba(255,255,255,0.1)}

/* Skeleton loader - mencegah CLS dengan mempertahankan dimensi layout */
.skeleton-shell { padding: 1.5rem; }
.skeleton-hero { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; min-height: 320px; }
.skeleton-block { background: linear-gradient(90deg, rgba(20,38,59,0.08) 25%, rgba(20,38,59,0.04) 50%, rgba(20,38,59,0.08) 75%); background-size: 200% 100%; animation: skeleton-shimmer 1.4s ease infinite; border-radius: 8px; }
@keyframes skeleton-shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
[data-bs-theme="dark"] .skeleton-block { background: linear-gradient(90deg, rgba(255,255,255,0.06) 25%, rgba(255,255,255,0.03) 50%, rgba(255,255,255,0.06) 75%); background-size: 200% 100%; animation: skeleton-shimmer 1.4s ease infinite; }
@media (max-width: 767.98px) { .skeleton-hero { grid-template-columns: 1fr; } .skeleton-metrics { grid-template-columns: repeat(2, 1fr); } }
</style>
