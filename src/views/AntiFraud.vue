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
          <span class="sej-kicker"><i class="fas fa-user-secret"></i>Modul Praktik Perbankan</span>
          <h1 class="sej-title">Anti-Fraud &amp; Fraud Detection</h1>
          <p class="sej-lede">Penipu zaman sekarang jarang membobol brankas. Mereka membujuk nasabah membuka pintu sendiri, meminjam rekening orang lain, dan berpindah lebih cepat daripada laporan masuk. Halaman ini membedah cara bank menangkapnya: anatomi fraud detection system, perang rule melawan model, pola fraud yang umum di Indonesia, sampai metrik yang jujur. Anggap saja ini peta ruang kontrol anti-fraud, ditulis dengan bahasa manusia.</p>
          <div class="sej-metrics">
            <div class="sej-metric"><label>Topik</label><strong>{{ topics.length }}</strong><span>Dari anatomi FDS sampai tata kelola.</span></div>
            <div class="sej-metric"><label>Pola Fraud</label><strong>{{ patternCount }}</strong><span>Modus umum di Indonesia beserta red flag-nya.</span></div>
            <div class="sej-metric"><label>Komponen FDS</label><strong>5</strong><span>Ingest, rule, model, case, feedback loop.</span></div>
            <div class="sej-metric"><label>Prinsip</label><strong>Deteksi Dini</strong><span>Menit pertama menentukan dana kembali atau hilang.</span></div>
          </div>
        </div>
        <div class="sej-side-stack">
          <div class="sej-side"><label>Alur Baca</label><h3>Mulai dari anatomi, akhiri dengan metrik</h3><p>Pahami dulu lima komponen FDS, lalu kapan rule menang dan kapan model menang. Setelah itu kenali pola fraudnya satu per satu, dan tutup dengan respons, eskalasi, serta metrik yang sehat.</p></div>
          <div class="sej-side"><label>Catatan Penting</label><p>Konten halaman ini ringkasan edukatif dan interpretasi praktik, bukan teks regulasi resmi dan bukan pengganti kebijakan anti-fraud internal bank. Untuk kewajiban formal, rujuk regulasi dan standar resmi yang berlaku.</p></div>
        </div>
      </section>

      <div class="sej-nav nav" role="tablist">
        <button class="sej-tab" :class="{ active: activeTab === 'overview' }" type="button" role="tab" @click="activeTab = 'overview'"><i class="fas fa-chart-line"></i><span><strong>Ringkasan Program</strong><span>Peta pilar, rule vs model, dan metrik sehat.</span></span></button>
        <button class="sej-tab" :class="{ active: activeTab === 'explorer' }" type="button" role="tab" @click="activeTab = 'explorer'"><i class="fas fa-sliders-h"></i><span><strong>Eksplorasi Topik</strong><span>Filter topik, baca red flag, dan analoginya.</span></span></button>
        <button class="sej-tab" :class="{ active: activeTab === 'reference' }" type="button" role="tab" @click="activeTab = 'reference'"><i class="fas fa-balance-scale"></i><span><strong>Pola &amp; Regulasi</strong><span>Kartu pola fraud dan pemetaan kerangka.</span></span></button>
      </div>

      <div class="tab-content sej-grid">
        <div v-if="activeTab === 'overview'" key="overview-tab">
          <div class="sej-grid two">
            <article class="sej-panel">
              <div class="sej-head"><h3>Lanskap pilar anti-fraud</h3><span class="sej-chip">{{ pillarBreakdown.length }} pilar</span></div>
              <p class="sej-copy">Lima pilar pembacaan modul ini: anatomi sistem, keputusan deteksi, pola fraud, operasi, dan tata kelola. Klik bar untuk masuk ke eksplorasi dengan filter pilar.</p>
              <div class="sej-bars">
                <button v-for="item in pillarBreakdown" :key="item.key" type="button" class="sej-bar" @click="jumpExplorer(item.key)"><span><strong>{{ item.label }}</strong><em>{{ item.summary }}</em></span><span class="sej-track"><b :style="{ width: (item.count / maxPillarCount) * 100 + '%', background: item.color }"></b></span><span class="sej-num">{{ item.count }}</span></button>
              </div>
            </article>
            <article class="sej-panel">
              <div class="sej-head"><h3>Rule vs Model</h3><span class="sej-chip">Dua senjata, satu tim</span></div>
              <div class="sej-mini-row">
                <div class="sej-mini"><label>Rule Menang Saat</label><strong>Pola Jelas</strong><span>Daftar hitam, batas keras, keputusan yang harus bisa diaudit.</span></div>
                <div class="sej-mini"><label>Model Menang Saat</label><strong>Sinyal Samar</strong><span>Banyak sinyal lemah yang hanya mencurigakan bila digabung.</span></div>
                <div class="sej-mini"><label>Manusia Menang Saat</label><strong>Nilai Besar</strong><span>Keputusan akhir dan komunikasi ke nasabah tetap manusia.</span></div>
              </div>
              <div class="sej-note">Rule itu rambu dan palang pintu, model itu petugas yang membaca situasi. Palang tanpa petugas kaku, petugas tanpa palang kewalahan.</div>
            </article>
          </div>
          <div class="sej-grid two">
            <article class="sej-panel">
              <div class="sej-head"><h3>Metrik yang sehat</h3><span class="sej-chip">Dibaca berpasangan</span></div>
              <div class="sej-mini-row">
                <div class="sej-mini"><label>Detection Rate</label><strong>Tertangkap</strong><span>Berapa banyak fraud yang berhasil dicegat sistem.</span></div>
                <div class="sej-mini"><label>False Positive</label><strong>Alarm Palsu</strong><span>Berapa alert yang ternyata transaksi sah.</span></div>
                <div class="sej-mini"><label>Time to Detect</label><strong>Kecepatan</strong><span>Berapa lama fraud diketahui sejak pertama terjadi.</span></div>
              </div>
              <div class="sej-note">Detection rate tinggi yang dibeli dengan false positive raksasa hanya memindahkan masalah ke analis dan nasabah. Alert yang terlalu cerewet membuat analis berhenti mendengarkan.</div>
            </article>
            <article class="sej-panel">
              <div class="sej-head"><h3>Anatomi FDS dalam lima langkah</h3><span class="sej-chip">Alur kejadian</span></div>
              <p class="sej-copy">Transaksi masuk dari semua kanal, dinilai rule dan model, alert yang layak menjadi kasus untuk analis, dan setiap keputusan kembali menjadi bahan belajar sistem.</p>
              <div class="sej-cards">
                <button v-for="item in anatomyTopics" :key="item.id" type="button" class="sej-card" :style="{ '--accent': getPillarColor(item.pillar) }" @click="jumpToTopic(item.id)"><div class="sej-card-top"><span class="sej-icon"><i class="fas fa-diagram-project"></i></span><span>{{ item.id }}</span></div><strong>{{ item.title.split(':')[0] }}</strong><p>{{ item.title.split(':').slice(1).join(':').trim() }}</p></button>
              </div>
            </article>
          </div>
          <article class="sej-panel">
            <div class="sej-head"><h3>Lab Skenario Fraud</h3><span class="sej-chip">Tabletop interaktif</span></div>
            <p class="sej-copy">Sudah membaca polanya, sekarang uji judgement-mu. Tiga insiden bercabang: lonjakan transfer ke rekening penampung, gelombang account takeover, dan QRIS merchant gadungan. Setiap keputusan ada harganya.</p>
            <router-link to="/anti-fraud/lab" class="btn btn-primary"><i class="fas fa-gamepad me-1"></i>Masuk lab, kamu analisnya</router-link>
          </article>
        </div>

        <div v-if="activeTab === 'explorer'" key="explorer-tab">
          <div class="sej-workspace">
            <article class="sej-panel sej-filter-panel">
              <div class="sej-head"><h3>Filter Workspace</h3><span class="sej-chip">{{ topics.length }} topik</span></div>
              <div class="sej-pillar-grid">
                <button v-for="item in pillarBreakdown" :key="item.key" type="button" class="sej-pillar" :class="{ active: activePillar === item.key }" :style="{ '--accent': item.color }" @click="togglePillar(item.key)"><strong>{{ item.label }}</strong><span>{{ item.count }} topik</span></button>
              </div>
              <div class="sej-form">
                <div><label for="topicSearch">Cari topik</label><input id="topicSearch" v-model="topicSearch" type="search" class="form-control" placeholder="Cari ID, judul, atau kata kunci"></div>
                <button type="button" class="btn btn-outline-secondary" @click="resetFilters">Atur ulang filter</button>
              </div>
            </article>
            <article class="sej-panel">
              <div class="sej-head"><h3>Daftar topik</h3><span class="sej-chip">{{ filteredTopics.length }} entri</span></div>
              <div class="sej-list">
                <button v-for="topic in filteredTopics" :data-search-id="topic.id" :key="topic.id" type="button" class="sej-item" :class="{ active: activeTopicId === topic.id }" :style="{ '--accent': getPillarColor(topic.pillar) }" @click="activeTopicId = topic.id"><div class="sej-item-top"><span class="sej-item-code">{{ topic.id }}</span><span class="sej-pill">{{ getPillarLabel(topic.pillar) }}</span></div><div class="sej-item-name">{{ topic.title }}</div><div class="sej-item-meta"><span>{{ topic.chapter_title }}</span><span>{{ topic.owner }}</span></div></button>
                <div v-if="filteredTopics.length === 0" class="sej-empty">Tidak ada topik yang cocok dengan filter saat ini.</div>
              </div>
            </article>
            <article class="sej-panel sej-inspector">
              <div class="sej-inspector-head"><small>Topic Inspector</small><strong>{{ activeTopic ? activeTopic.id : '-' }}</strong><span>{{ activeTopic ? activeTopic.title : 'Pilih topik untuk membaca detail.' }}</span></div>
              <div class="sej-inspector-body">
                <div class="sej-meta"><span>{{ activeTopic ? getPillarLabel(activeTopic.pillar) : '-' }}</span><span>{{ activeTopic ? activeTopic.chapter_title : '-' }}</span><span>{{ activeTopic ? activeTopic.cadence : '-' }}</span><span>{{ activeTopic ? activeTopic.owner : '-' }}</span></div>
                <div class="sej-callout"><span class="sej-label">Ringkasan</span><RequirementSummary :text="activeTopic ? activeTopic.summary : ''" empty-text="Pilih topik untuk membaca ringkasan." /></div>
                <div class="sej-note"><span class="sej-label"><i class="fas fa-lightbulb me-1"></i>Analogi Street Smart</span><div class="mt-2">{{ activeTopic ? activeTopic.analogy : '-' }}</div></div>
                <div class="sej-callout"><span class="sej-label">Fokus Praktik</span><ul class="sej-plain"><li v-for="(item, idx) in (activeTopic ? activeTopic.focus : [])" :key="idx">{{ item }}</li></ul></div>
                <div class="sej-callout"><span class="sej-label">Sinyal dan Red Flag</span><ul class="sej-plain"><li v-for="(item, idx) in (activeTopic ? activeTopic.evidence : [])" :key="idx">{{ item }}</li></ul></div>
              </div>
            </article>
          </div>
        </div>

        <div v-if="activeTab === 'reference'" key="reference-tab">
          <div class="sej-refspace">
            <article class="sej-panel">
              <div class="sej-head"><h3>Pola fraud yang umum di Indonesia</h3><span class="sej-chip">{{ patternCount }} pola</span></div>
              <p class="sej-copy">Setiap pola punya sidik jari berbeda. Klik kartu untuk membaca sinyal, red flag, dan fokus praktiknya di tab eksplorasi.</p>
              <div class="sej-cards">
                <button v-for="item in patternTopics" :key="item.id" type="button" class="sej-card" :style="{ '--accent': getPillarColor(item.pillar) }" @click="jumpToTopic(item.id)"><div class="sej-card-top"><span class="sej-icon"><i class="fas fa-user-secret"></i></span><span>{{ item.id }}</span></div><strong>{{ item.title.split(':')[0] }}</strong><p>{{ item.title.split(':').slice(1).join(':').trim() }}</p></button>
              </div>
            </article>
            <article class="sej-panel">
              <div class="sej-head"><h3>Pemetaan ke kerangka di situs ini</h3><span class="sej-chip">Rujukan umum</span></div>
              <p class="sej-copy">Anti-fraud tidak berdiri sendiri. Kerangka berikut adalah pasangan alaminya, dirujuk secara umum tanpa mengarang pasal spesifik.</p>
              <div class="sej-bars">
                <router-link v-for="link in regulationLinks" :key="link.to" :to="link.to" class="sej-bar"><span><strong>{{ link.label }}</strong><em>{{ link.note }}</em></span><span class="sej-num"><i class="fas fa-arrow-right"></i></span></router-link>
                <router-link to="/anti-fraud/matriks" class="sej-bar"><span><strong>Matriks Taktik Fraud</strong><em>Peta rantai serangan ala ATT&amp;CK: 7 taktik, 28 teknik, filter per pola fraud.</em></span><span class="sej-num"><i class="fas fa-chess-knight"></i></span></router-link>
              </div>
              <div class="sej-note">Mau merasakan sendiri tarik-menarik ambang rule? Mainkan <router-link to="/anti-fraud/playground">FDS Playground</router-link>: geser ambang nominal, velocity, dan skor risiko pada 600 transaksi simulasi, lalu lihat detection rate melawan false positive.</div>
              <div class="sej-note">Disclaimer: seluruh isi modul ini ringkasan edukatif dan interpretasi praktik. Bukan teks regulasi resmi, bukan pengganti kebijakan anti-fraud internal, dan bukan nasihat hukum. Untuk kewajiban formal, rujuk dokumen resmi OJK, Bank Indonesia, dan standar terkait.</div>
            </article>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import searchDeepLink from '../mixins/searchDeepLink';

export default {
  name: 'AntiFraud',
  mixins: [searchDeepLink],
  data() {
    return {
      loading: true,
      error: null,
      activeTab: 'overview',
      topics: [],
      pillarMeta: {
        'Anatomi': { label: 'Anatomi FDS', color: '#0f766e', icon: 'fa-diagram-project', summary: 'Ingest, rule, model, case, feedback loop.' },
        'Keputusan': { label: 'Rule vs Model', color: '#2563eb', icon: 'fa-scale-balanced', summary: 'Kapan rule menang, kapan model menang.' },
        'Pola Fraud': { label: 'Pola Fraud', color: '#dc2626', icon: 'fa-user-secret', summary: 'Modus umum di Indonesia dan red flag-nya.' },
        'Operasi': { label: 'Operasi & Metrik', color: '#d97706', icon: 'fa-gauge-high', summary: 'Respons, eskalasi, dan metrik yang sehat.' },
        'Tata Kelola': { label: 'Tata Kelola', color: '#047857', icon: 'fa-building', summary: 'Pemetaan ke regulasi dan standar.' },
      },
      regulationLinks: [
        { to: '/frameworks/seojk', label: 'SEOJK 29/2022', note: 'Ketahanan siber dan pelaporan insiden perbankan.' },
        { to: '/frameworks/pojk-11-2022', label: 'POJK 11/2022', note: 'Penyelenggaraan teknologi informasi bank umum.' },
        { to: '/frameworks/uu-pdp-27-2022', label: 'UU PDP 27/2022', note: 'Perlindungan data pribadi nasabah dalam pemantauan fraud.' },
        { to: '/frameworks/iso27001', label: 'ISO 27001:2022', note: 'Kontrol akses, pencatatan, dan pengelolaan insiden.' },
        { to: '/frameworks/nist-csf-2', label: 'NIST CSF 2.0', note: 'Fungsi Detect dan Respond sebagai bahasa bersama.' },
      ],
      activePillar: '',
      topicSearch: '',
      activeTopicId: null,
    };
  },
  computed: {
    patternCount() {
      return this.topics.filter(t => t.pillar === 'Pola Fraud').length;
    },
    patternTopics() {
      return this.topics.filter(t => t.pillar === 'Pola Fraud');
    },
    anatomyTopics() {
      return this.topics.filter(t => t.pillar === 'Anatomi');
    },
    pillarBreakdown() {
      return Object.entries(this.pillarMeta)
        .map(([key, meta]) => ({
          key,
          label: meta.label,
          color: meta.color,
          icon: meta.icon,
          summary: meta.summary,
          count: this.topics.filter(t => t.pillar === key).length,
        }))
        .filter(item => item.count > 0);
    },
    maxPillarCount() {
      return Math.max(...this.pillarBreakdown.map(p => p.count), 1);
    },
    filteredTopics() {
      const query = (this.topicSearch || '').trim().toLowerCase();
      return this.topics.filter(topic => {
        if (this.activePillar && topic.pillar !== this.activePillar) return false;
        if (!query) return true;
        return [topic.id, topic.title, topic.summary, topic.chapter_title].join(' ').toLowerCase().includes(query);
      });
    },
    activeTopic() {
      return this.topics.find(t => t.id === this.activeTopicId) || null;
    },
  },
  watch: {
    filteredTopics() {
      if (this.filteredTopics.length && !this.filteredTopics.find(t => t.id === this.activeTopicId)) {
        this.activeTopicId = this.filteredTopics[0]?.id || null;
      }
    },
  },
  methods: {
    getPillarColor(pillar) { return this.pillarMeta[pillar]?.color || '#144e72'; },
    getPillarLabel(pillar) { return this.pillarMeta[pillar]?.label || pillar || '-'; },
    resetFilters() {
      this.activePillar = '';
      this.topicSearch = '';
    },
    togglePillar(key) { this.activePillar = this.activePillar === key ? '' : key; },
    jumpExplorer(pillar = '') {
      this.activePillar = pillar || '';
      this.topicSearch = '';
      this.activeTab = 'explorer';
    },
    jumpToTopic(id) {
      this.resetFilters();
      this.activeTopicId = id;
      this.activeTab = 'explorer';
    },
    retryLoad() { this.loadData(); },
    async loadData() {
      try {
        this.loading = true;
        this.error = null;
        const res = await fetch(`/data/anti_fraud.json?t=${new Date().getTime()}`);
        if (!res.ok) throw new Error(`Gagal memuat data anti-fraud: HTTP ${res.status}`);
        const data = await res.json();
        this.topics = Array.isArray(data) ? data : [];
        if (this.topics.length > 0) this.activeTopicId = this.topics[0].id;
      } catch (error) {
        console.error('Error loading anti-fraud data:', error);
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
.sej-nav{display:grid;grid-template-columns:repeat(3,1fr);gap:.75rem}
.sej-tab{display:grid;grid-template-columns:auto 1fr;gap:.72rem;align-items:center;padding:.82rem .88rem;border-radius:18px;border:1px solid var(--line);background:linear-gradient(180deg,rgba(255,250,242,.94) 0%,rgba(239,245,246,.94) 100%);text-align:left;color:var(--ink);box-shadow:0 12px 24px rgba(15,23,42,.04);cursor:pointer}
.sej-tab.active{border-color:rgba(15,118,110,.24);box-shadow:0 18px 30px rgba(15,118,110,.1)}
.sej-tab i{width:2.35rem;height:2.35rem;display:inline-flex;align-items:center;justify-content:center;border-radius:14px;background:rgba(20,38,59,.06)}
.sej-tab strong{display:block;font-size:.9rem;font-weight:800}
.sej-tab span{display:block;margin-top:.14rem;color:var(--muted);font-size:.76rem;line-height:1.4}
.sej-grid{display:grid;gap:1rem}
.sej-grid.two{grid-template-columns:1.06fr .94fr}
.sej-panel{padding:1rem;border-radius:20px}
.sej-head{display:flex;align-items:center;justify-content:space-between;gap:.85rem;margin-bottom:.7rem}
.sej-head h3{margin:0;font-size:.98rem;font-weight:800}
.sej-chip,.sej-pill,.sej-meta span,.sej-ref{display:inline-flex;align-items:center;gap:.3rem;padding:.24rem .52rem;border-radius:999px;font-size:.7rem;font-weight:700;line-height:1.2}
.sej-chip{background:rgba(20,38,59,.08);color:var(--ink)}
.sej-copy{margin:0 0 .85rem;color:var(--muted);line-height:1.6;font-size:.84rem}
.sej-bars,.sej-cards,.sej-hotspots,.sej-families{display:grid;gap:.65rem}
.sej-bar,.sej-hotspot,.sej-family,.sej-card{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(180px,1fr) auto;gap:.68rem;align-items:center;padding:.62rem .72rem;border-radius:16px;border:1px solid transparent;background:rgba(255,255,255,.55);text-align:left;cursor:pointer;transition:border-color .15s ease,transform .15s ease,box-shadow .15s ease}
.sej-family{grid-template-columns:1fr auto}
.sej-bar:hover,.sej-hotspot:hover,.sej-family:hover,.sej-bar.active,.sej-hotspot.active,.sej-family.active{transform:translateY(-1px);border-color:rgba(20,78,114,.22);box-shadow:0 12px 22px rgba(20,78,114,.08)}
.sej-bar strong,.sej-hotspot strong,.sej-family strong{display:block;font-size:.86rem}
.sej-bar em,.sej-hotspot em,.sej-family em{display:block;margin-top:.12rem;color:var(--muted);font-size:.74rem;font-style:normal}
.sej-track{height:.44rem;border-radius:999px;background:rgba(20,38,59,.08);overflow:hidden}
.sej-track b{display:block;height:100%;border-radius:inherit}
.sej-num{min-width:2.2rem;text-align:right;font-weight:800}
.sej-cards{grid-template-columns:repeat(2,1fr)}
.sej-card{display:block;width:100%;padding:.76rem .8rem;border-radius:16px;border:1px solid var(--line);background:rgba(255,255,255,.75);text-align:left;cursor:pointer}
.sej-card.active{border-color:rgba(20,78,114,.24);box-shadow:0 16px 28px rgba(20,78,114,.08);background:rgba(238,245,245,.72)}
.sej-card-top{display:flex;align-items:center;justify-content:space-between;gap:.55rem;color:var(--muted);font-size:.64rem;text-transform:uppercase;letter-spacing:.06em;font-weight:700}
.sej-icon{width:1.9rem;height:1.9rem;display:inline-flex;align-items:center;justify-content:center;border-radius:12px;background:rgba(20,78,114,.12);color:var(--accent);font-size:.8rem}
.sej-card strong{display:block;margin-top:.42rem;font-size:.86rem;font-weight:800}
.sej-card p{margin:.22rem 0 0;color:var(--muted);font-size:.72rem;line-height:1.4}
.sej-mini-row{display:grid;grid-template-columns:repeat(3,1fr);gap:.65rem;margin-bottom:.8rem}
.sej-mini{padding:.72rem .78rem;border-radius:16px}
.sej-mini label{color:var(--muted)}
.sej-mini strong{display:block;margin-top:.2rem;font-size:1.08rem;font-weight:800;color:#144e72}
.sej-mini span{display:block;margin-top:.14rem;color:var(--muted);font-size:.72rem;line-height:1.4}
.sej-workspace{display:grid;grid-template-columns:.85fr 1.15fr;gap:1rem}
.sej-filter-panel{grid-column:1 / -1}
.sej-refspace{display:grid;grid-template-columns:.82fr 1.18fr;gap:1rem}
.sej-pillar-grid{display:flex;flex-wrap:wrap;gap:.55rem;margin-bottom:.8rem}
.sej-pillar{flex:1 1 auto;padding:.62rem .68rem;border-radius:16px;border:1px solid var(--line);background:rgba(255,255,255,.75);text-align:left;cursor:pointer}
.sej-pillar.active{border-color:rgba(20,78,114,.24);background:rgba(238,245,245,.72);box-shadow:0 12px 24px rgba(20,78,114,.08)}
.sej-pillar strong{display:block;font-size:.82rem;font-weight:800;color:var(--accent)}
.sej-pillar span{display:block;margin-top:.12rem;color:var(--muted);font-size:.74rem}
.sej-form{display:flex;gap:.75rem;align-items:flex-end}
.sej-form > div { flex: 1; }
.sej-form label{margin-bottom:.3rem;color:var(--muted)}
.sej-summary{margin-top:.85rem;padding:.82rem .88rem;border-radius:18px;background:linear-gradient(180deg,rgba(25,61,87,.95) 0%,rgba(20,78,114,.95) 100%);color:#fffaf2}
.sej-summary small{display:block;color:rgba(255,250,242,.7);font-size:.72rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em}
.sej-summary strong{display:block;margin-top:.28rem;font-size:1.72rem;font-weight:800;line-height:1}
.sej-summary span{display:block;margin-top:.42rem;color:rgba(255,250,242,.78);font-size:.78rem;line-height:1.5}
.sej-list{display:flex;flex-direction:column;max-height:760px;overflow-y:auto;padding-right:.12rem}
.sej-item{position:relative;width:100%;padding:.7rem .78rem .66rem .88rem;margin-bottom:.55rem;border-radius:14px;border:1px solid rgba(20,38,59,.08);background:#fff;text-align:left;cursor:pointer;content-visibility:auto;contain-intrinsic-size:auto 80px}
.sej-item:last-child{margin-bottom:0}
.sej-item.active{border-color:rgba(15,118,110,.35);border-left-width:.28rem;background:rgba(238,245,245,.6)}
.sej-item:before{content:'';position:absolute;left:0;top:.68rem;bottom:.68rem;width:.18rem;border-radius:999px;background:var(--accent,#0f766e)}
.sej-item-top{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center;justify-content:space-between}
.sej-item-code{font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,"Courier New",monospace;font-size:.76rem;font-weight:800;color:var(--accent,#0f766e)}
.sej-item-name{margin:.28rem 0 .2rem;font-size:.88rem;font-weight:700;line-height:1.38;color:var(--ink)}
.sej-item-meta{color:var(--muted);font-size:.74rem;line-height:1.4}
.sej-item-meta span+span::before{content:'•';margin:0 .4rem;color:rgba(20,38,59,.35)}
.sej-pill{padding:.2rem .45rem;font-size:.68rem;background:rgba(20,38,59,.08);color:var(--ink)}
.sej-inspector{position:relative;top:auto;min-height:760px;display:flex;flex-direction:column}
.sej-inspector-head{padding-bottom:.85rem;border-bottom:1px solid var(--line)}
.sej-inspector-head strong{display:block;margin-top:.35rem;font-size:1rem;font-weight:800;color:#0f766e}
.sej-inspector-head span{display:block;margin-top:.28rem;font-size:.9rem;font-weight:800;line-height:1.4}
.sej-inspector-body{display:grid;gap:.75rem;padding-top:.85rem;flex:1;min-height:0;overflow:auto;align-content:start}
.sej-meta{display:flex;flex-wrap:wrap;gap:.45rem}
.sej-meta span{background:rgba(20,38,59,.06);color:var(--ink);font-size:.72rem}
.sej-callout,.sej-note{padding:.76rem .84rem;border-radius:16px;border:1px solid var(--line);line-height:1.62}
.sej-callout{background:rgba(255,255,255,.75)}
.sej-note{background:rgba(238,245,245,.84)}
.sej-plain{margin:.15rem 0 0;padding-left:1rem;color:var(--muted);font-size:.78rem;line-height:1.6}
.sej-plain li{margin-bottom:.16rem}
.sej-refs{display:flex;flex-wrap:wrap;gap:.4rem}
.sej-ref{border:1px solid rgba(20,38,59,.12);background:rgba(255,255,255,.82);color:var(--ink);font-size:.7rem;cursor:pointer}
.sej-empty{padding:.9rem;border-radius:16px;border:1px dashed rgba(20,38,59,.18);background:rgba(255,255,255,.6);color:var(--muted);text-align:center;line-height:1.55}

.loading-state,.error-state{display:flex;align-items:center;justify-content:center;min-height:400px}
.loading-spinner,.error-message{text-align:center;padding:2rem;border-radius:20px;background:rgba(255,251,245,.98)}
.loading-spinner i{font-size:2rem;color:var(--muted)}
.loading-spinner p,.error-message p{margin-top:.5rem;color:var(--muted)}

@media (max-width:1440px){.sej-hero{min-height:280px;padding:1.25rem}.sej-title{font-size:clamp(1.8rem,3.2vw,2.5rem);margin:.8rem 0 .5rem}.sej-metric{min-height:80px;padding:.55rem .65rem}.sej-metric strong{font-size:1.35rem}.sej-list,.sej-inspector{max-height:520px}}
@media (max-width:991.98px){.sej-workspace,.sej-refspace{grid-template-columns:1fr}.sej-inspector{position:static;min-height:auto}}
@media (max-width:1199.98px){.sej-hero,.sej-metric,.sej-side{min-height:auto}.sej-hero,.sej-nav,.sej-grid.two,.sej-refspace,.sej-metrics,.sej-mini-row,.sej-cards,.sej-grid{grid-template-columns:1fr}.sej-bar,.sej-hotspot,.sej-family{grid-template-columns:1fr}}
@media (max-width:767.98px){.sej-hero,.sej-panel{padding:1.2rem;border-radius:22px}.sej-pillar-grid{grid-template-columns:1fr}}

[data-bs-theme="dark"] .sej-page{--ink:#f8fafc;--muted:#94a3b8;--line:rgba(255,255,255,.1);--shell:linear-gradient(180deg,#0f172a 0%,#1e293b 100%);--accent-muted:rgba(255,255,255,0.05)}
[data-bs-theme="dark"] .sej-metric,[data-bs-theme="dark"] .sej-side,[data-bs-theme="dark"] .sej-panel,[data-bs-theme="dark"] .sej-mini,[data-bs-theme="dark"] .sej-side-card{background:rgba(30,41,59,0.5);border-color:rgba(255,255,255,0.1)}
[data-bs-theme="dark"] .sej-tab{background:rgba(30,41,59,0.6);border-color:rgba(255,255,255,0.1)}
[data-bs-theme="dark"] .sej-tab.active{background:rgba(30,41,59,0.9);border-color:var(--accent,#48cae4)}
[data-bs-theme="dark"] .sej-tab i,[data-bs-theme="dark"] .sej-icon{background:rgba(255,255,255,0.1)}
[data-bs-theme="dark"] .sej-item,[data-bs-theme="dark"] .sej-tile,[data-bs-theme="dark"] .sej-pillar,[data-bs-theme="dark"] .sej-fn{background:rgba(30,41,59,0.6);border-color:rgba(255,255,255,0.1)}
[data-bs-theme="dark"] .sej-item.active,[data-bs-theme="dark"] .sej-tile.active,[data-bs-theme="dark"] .sej-pillar.active,[data-bs-theme="dark"] .sej-fn.active{background:rgba(30,41,59,0.9);border-color:var(--accent,#48cae4)}
[data-bs-theme="dark"] .sej-item-code,[data-bs-theme="dark"] .sej-code,[data-bs-theme="dark"] .sej-item-name,[data-bs-theme="dark"] .sej-inspector-head strong,[data-bs-theme="dark"] .sej-mini strong{color:var(--accent,#48cae4)}
[data-bs-theme="dark"] .sej-card{background:rgba(30,41,59,0.6);border-color:rgba(255,255,255,0.1)}
[data-bs-theme="dark"] .sej-card.active{background:rgba(30,41,59,0.9);border-color:var(--accent,#48cae4)}
[data-bs-theme="dark"] .sej-chip,[data-bs-theme="dark"] .sej-pill,[data-bs-theme="dark"] .sej-meta span{background:rgba(255,255,255,0.1)}
[data-bs-theme="dark"] .sej-track,[data-bs-theme="dark"] .sej-priority-track{background:rgba(255,255,255,0.1)}
[data-bs-theme="dark"] .sej-callout{background:rgba(30,41,59,0.4)}
[data-bs-theme="dark"] .sej-note{background:rgba(30,41,59,0.7);border-color:var(--accent,#48cae4)}
[data-bs-theme="dark"] .sej-ref{background:rgba(30,41,59,0.8);border-color:rgba(255,255,255,0.1)}
[data-bs-theme="dark"] .sej-empty{background:rgba(30,41,59,0.3);border-color:rgba(255,255,255,0.1)}
[data-bs-theme="dark"] .sej-modal-shell{display:grid;grid-template-rows:auto minmax(0, 1fr);max-height:85vh;border-radius:20px;overflow:hidden;background:#fff;box-shadow:0 24px 64px rgba(15,23,42,.24),0 8px 24px rgba(15,23,42,.12)}
[data-bs-theme="dark"] .sej-modal-artifact-list li,[data-bs-theme="dark"] .sej-modal-empty{background:rgba(255,255,255,0.05);color:var(--ink)}
[data-bs-theme="dark"] .sej-modal-scope{background:rgba(255,255,255,0.1);color:#48cae4}
[data-bs-theme="dark"] .sej-modal-req-btn{background:rgba(30,41,59,0.8);border-color:rgba(255,255,255,0.1);color:var(--ink)}

/* Skeleton loader - mencegah CLS dengan mempertahankan dimensi layout */
.skeleton-shell { padding: 1.5rem; }
.skeleton-hero { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; min-height: 320px; }
.skeleton-metrics { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.75rem; margin-top: 1rem; }
.skeleton-metric { height: 5rem; border-radius: 12px; }
.skeleton-block { background: linear-gradient(90deg, rgba(20,38,59,0.08) 25%, rgba(20,38,59,0.04) 50%, rgba(20,38,59,0.08) 75%); background-size: 200% 100%; animation: skeleton-shimmer 1.4s ease infinite; border-radius: 8px; }
@keyframes skeleton-shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
[data-bs-theme="dark"] .skeleton-block { background: linear-gradient(90deg, rgba(255,255,255,0.06) 25%, rgba(255,255,255,0.03) 50%, rgba(255,255,255,0.06) 75%); background-size: 200% 100%; animation: skeleton-shimmer 1.4s ease infinite; }
@media (max-width: 767.98px) { .skeleton-hero { grid-template-columns: 1fr; } .skeleton-metrics { grid-template-columns: repeat(2, 1fr); } }
a.sej-bar{text-decoration:none;color:inherit}
</style>
