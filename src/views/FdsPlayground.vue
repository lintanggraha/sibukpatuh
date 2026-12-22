<template>
  <div class="sej-page">
    <div class="sej-shell">
      <section class="sej-hero">
        <div>
          <span class="sej-kicker"><i class="fas fa-sliders-h"></i>FDS Playground</span>
          <h1 class="sej-title">Mainkan Ambang Rule-nya</h1>
          <p class="sej-lede">Ini ruang kontrol mini: 15.000 transaksi simulasi mengalir, sebagian fraud dari enam pola yang umum dilaporkan di Indonesia, termasuk pola jaringan 1 ke banyak rekening, banyak ke 1, dan banyak ke banyak dalam waktu yang tidak normal bagi manusia, deposit judi online nominal kecil berulang, dan rekening dormant yang tiba-tiba aktif. Geser ambang rule-nya dan lihat sendiri tarik-menariknya. Makin ketat, makin banyak fraud tertangkap, tapi nasabah sah ikut terblokir. Tidak ada ambang yang sempurna, yang ada ambang yang jujur soal harganya.</p>
          <div class="sej-metrics">
            <div class="sej-metric"><label>Transaksi</label><strong>{{ transactions.length }}</strong><span>Aliran simulasi satu hari.</span></div>
            <div class="sej-metric"><label>Fraud di Aliran</label><strong>{{ result.totalFraud }}</strong><span>Empat pola, label tersembunyi dari rule.</span></div>
            <div class="sej-metric"><label>Detection Rate</label><strong>{{ pct(result.detectionRate) }}</strong><span>{{ result.tp }} tertangkap, {{ result.fn }} lolos.</span></div>
            <div class="sej-metric"><label>False Positive</label><strong>{{ pct(result.falsePositiveRatio) }}</strong><span>{{ result.fp }} nasabah sah ikut terblokir.</span></div>
          </div>
        </div>
        <div class="sej-side-stack">
          <div class="sej-side"><label>Cara Main</label><p>Atur panel rule di bawah, baca hasilnya, baru bandingkan dengan tiga preset skenario di bawah panel hasil. Tiap preset dijelaskan isinya dan kenapa hasilnya begitu.</p><button type="button" class="pg-reseed" @click="reseed"><i class="fas fa-dice"></i> Acak ulang aliran (seed {{ seed }})</button>
          </div>
          <div class="sej-side"><label>Catatan</label><p>Seluruh data di halaman ini simulasi edukatif dengan seed tetap, bukan data nasabah dan bukan ambang rule bank mana pun. Kembali ke <router-link to="/anti-fraud">modul Anti-Fraud</router-link> untuk teorinya.</p></div>
        </div>
      </section>

      <article class="sej-panel">
        <div class="sej-head"><h3>Preset skenario</h3><span class="sej-chip">klik untuk memasang</span></div>
        <p class="sej-copy">Preset adalah paket pengaturan panel rule di bawah. Angka hasil tiap preset dihitung langsung dari aliran transaksi yang sama, jadi perbandingannya adil. Pasang satu, lalu geser kenopnya untuk merasakan bedanya. Setelah rule ditentukan, data fraud yang tertangkap dan yang lolos dapat diekspor di bagian <a href="#dummy-sampling">Dummy Sampling</a> di bawah.</p>
        <div class="pg-presets">
          <button v-for="(preset, key) in presets" :key="key" type="button" class="pg-preset" :class="{ active: activePreset === key }" @click="applyPreset(key)">
            <strong>{{ preset.label }}</strong>
            <span>{{ preset.description }}</span>
            <span class="pg-preset-settings">{{ presetSettings(preset) }}</span>
            <span>{{ preset.why }}</span>
            <span class="pg-preset-result">Hasil di aliran ini: detection rate {{ pct(presetResults[key].detectionRate) }}, false positive {{ pct(presetResults[key].falsePositiveRatio) }} ({{ presetResults[key].fp }} nasabah sah terblokir), kerugian dicegah {{ formatRupiah(presetResults[key].preventedLoss) }}.</span>
          </button>
        </div>
      </article>

      <div class="sej-grid two">
        <article class="sej-panel">
          <div class="sej-head"><h3>Panel Rule</h3><span class="sej-chip">langsung menghitung ulang</span></div>
          <p class="sej-copy">Setiap sinyal menyumbang skor risiko. Transaksi diblokir bila skor gabungannya mencapai skor minimum. Matikan sinyalnya, sumbangannya hilang.</p>

          <div class="pg-scoring">
            <label class="pg-channels-label">Cara menentukan skor tiap parameter</label>
            <span class="pg-channel-note">Tiap kanal batasnya sendiri, karena karakter salurannya beda: corporate nominalnya besar, laku pandai kecil tapi sering. Simulator menilai transaksi memakai batas kanalnya: nominal mencapai ambang kanal kena poin penuh, di atas separuhnya kena poin separuh. Velocity melewati batas kanal kena poin penuh, di atas separuhnya kena poin separuh. Angka di kanan nama kanal adalah jumlah transaksi kanal itu dari total 15.000 transaksi simulasi. Kanal yang tidak dicentang lolos tanpa skor, seolah rule tidak dipasang di kanal itu.</span>
            <div class="pg-channel-rows">
              <div v-for="channel in channelOptions" :key="channel" class="pg-channel-row" :class="{ off: !rules.channels.includes(channel) }">
                <label class="pg-toggle"><input type="checkbox" :value="channel" v-model="rules.channels" @change="activePreset = null"> <strong>{{ channel }}</strong> <span>{{ channelCounts[channel].toLocaleString('id-ID') }} dari {{ transactions.length.toLocaleString('id-ID') }} transaksi</span></label>
                <div class="pg-channel-bounds">
                  <label>Ambang nominal Rp <input type="number" min="1" max="500" step="1" :value="Math.round(rules.channelRules[channel].amountThreshold/1000000)" @input="setChannelAmount(channel, $event.target.value)"> juta</label>
                  <label>Frekuensi maks <input type="number" min="1" max="100" step="1" v-model.number="rules.channelRules[channel].velocityLimit" @input="activePreset = null"> x
                    <select v-model="rules.channelRules[channel].velocityUnit" @change="activePreset = null"><option value="hour">per jam</option><option value="day">per hari</option></select>
                  </label>
                  <label class="pg-service-off"><input type="checkbox" v-model="rules.channelRules[channel].serviceOffEnabled" @change="activePreset = null"> Service dinonaktifkan jam
                    <input type="number" min="0" max="23" v-model.number="rules.channelRules[channel].serviceOffStart" @input="activePreset = null" :disabled="!rules.channelRules[channel].serviceOffEnabled">.00 s/d
                    <input type="number" min="0" max="23" v-model.number="rules.channelRules[channel].serviceOffEnd" @input="activePreset = null" :disabled="!rules.channelRules[channel].serviceOffEnabled">.00
                  </label>
                </div>
              </div>
            </div>
            <div class="pg-unit" role="group" aria-label="Mode skoring">
              <button type="button" :class="{ active: rules.scoringMode === 'auto' }" @click="setScoringMode('auto')">Skoring otomatis</button>
              <button type="button" :class="{ active: rules.scoringMode === 'manual' }" @click="setScoringMode('manual')">Atur skor sendiri</button>
            </div>
            <span class="pg-channel-note" v-if="rules.scoringMode === 'auto'">Bobot bawaan mengikuti praktik FDS nyata dan berjumlah tepat 100: velocity +15, nominal +15, dana masuk-keluar cepat +15, perangkat baru +10, penerima baru +5, pola jaringan dan 1 ke 1 berulang, nominal kecil berulang, rekening dormant, dan jam tidak wajar masing-masing +5 karena banyak nasabah sah bertransaksi malam. Kamu cukup menggeser garis blokir di bawah.</span>
            <template v-else>
              <span class="pg-channel-note">Tentukan sendiri berapa poin tiap parameter berdasarkan realita di tempatmu, per kanal. Pilih kanalnya, tabel di bawah berubah mengikuti batas kanal itu. Garis blokir di bawah menentukan total minimum untuk memblokir. Skor total tetap mentok 100.</span>
              <div class="pg-unit pg-channel-pick" role="group" aria-label="Kanal yang diatur skornya">
                <button v-for="channel in channelOptions" :key="channel" type="button" :class="{ active: weightChannel === channel }" @click="weightChannel = channel">{{ channel }}</button>
              </div>
              <div class="pg-weights">
                <div class="pg-weight-head"><span>Parameter</span><span>Poin</span></div>
                <div class="pg-weight-row">
                  <span>Nominal</span>
                  <label>melewati ambang {{ weightChannel }} ({{ formatRupiah(rules.channelRules[weightChannel].amountThreshold) }}) <input type="number" min="0" max="100" v-model.number="selectedWeights.amountOver" @input="activePreset = null"></label>
                  <label>di atas separuh ambang ({{ formatRupiah(rules.channelRules[weightChannel].amountThreshold/2) }}) <input type="number" min="0" max="100" v-model.number="selectedWeights.amountHalf" @input="activePreset = null"></label>
                </div>
                <div class="pg-weight-row">
                  <span>Velocity</span>
                  <label>melewati batas {{ weightChannel }} ({{ rules.channelRules[weightChannel].velocityLimit }}x {{ rules.channelRules[weightChannel].velocityUnit === 'day' ? 'per hari' : 'per jam' }}) <input type="number" min="0" max="100" v-model.number="selectedWeights.velocityOver" @input="activePreset = null"></label>
                  <label>di atas separuh batas ({{ Math.floor(rules.channelRules[weightChannel].velocityLimit/2) }}x) <input type="number" min="0" max="100" v-model.number="selectedWeights.velocityHalf" @input="activePreset = null"></label>
                </div>
                <div class="pg-weight-row single">
                  <span>Perangkat baru</span>
                  <label><input type="number" min="0" max="100" v-model.number="selectedWeights.newDevice" @input="activePreset = null"></label>
                </div>
                <div class="pg-weight-row single">
                  <span>Penerima baru</span>
                  <label><input type="number" min="0" max="100" v-model.number="selectedWeights.beneficiaryNew" @input="activePreset = null"></label>
                </div>
                <div class="pg-weight-row single">
                  <span>Jam tidak wajar</span>
                  <label><input type="number" min="0" max="100" v-model.number="selectedWeights.oddHour" @input="activePreset = null"></label>
                </div>
                <div class="pg-weight-row single">
                  <span>Dana masuk-keluar cepat</span>
                  <label><input type="number" min="0" max="100" v-model.number="selectedWeights.rapidRoundTrip" @input="activePreset = null"></label>
                </div>
                <div class="pg-weight-row single">
                  <span>1 ke banyak rekening</span>
                  <label><input type="number" min="0" max="100" v-model.number="selectedWeights.fanOut" @input="activePreset = null"></label>
                </div>
                <div class="pg-weight-row single">
                  <span>Banyak ke 1 rekening</span>
                  <label><input type="number" min="0" max="100" v-model.number="selectedWeights.fanIn" @input="activePreset = null"></label>
                </div>
                <div class="pg-weight-row single">
                  <span>Banyak ke banyak rekening</span>
                  <label><input type="number" min="0" max="100" v-model.number="selectedWeights.fanMesh" @input="activePreset = null"></label>
                </div>
                <div class="pg-weight-row single">
                  <span>Nominal kecil berulang</span>
                  <label><input type="number" min="0" max="100" v-model.number="selectedWeights.smallRepeat" @input="activePreset = null"></label>
                </div>
                <div class="pg-weight-row single">
                  <span>Rekening dormant aktif</span>
                  <label><input type="number" min="0" max="100" v-model.number="selectedWeights.dormantBurst" @input="activePreset = null"></label>
                </div>
                <div class="pg-weight-row single">
                  <span>1 ke 1 berulang</span>
                  <label><input type="number" min="0" max="100" v-model.number="selectedWeights.pairRepeat" @input="activePreset = null"></label>
                </div>
                <div class="pg-weight-total"><span>Total sinyal terkuat {{ weightChannel }}</span><strong>{{ weightTotal }} poin</strong></div>
              </div>
              <button type="button" class="btn btn-outline-secondary btn-sm" @click="resetWeights">Kembalikan bobot bawaan</button>
            </template>
          </div>

          <div class="pg-control">
            <label>Garis blokir: skor risiko minimum <strong>{{ rules.minRiskScore }}</strong></label>
            <input type="range" min="0" max="100" step="5" v-model.number="rules.minRiskScore" @input="activePreset = null">
            <span>Tiap transaksi mengumpulkan skor 0-100 dari sinyal di atas dan bawah. Bila skornya mencapai angka ini, transaksi diblokir. Makin rendah garisnya, makin banyak fraud tertangkap tapi nasabah sah ikut kena. Inilah kenop utama trade-off di kurva sebelah.</span>
          </div>
          <div class="pg-signals">
            <div class="pg-signal-head"><span>Sinyal perilaku</span><span>Skor</span></div>
            <div class="pg-signal-row">
              <label><input type="checkbox" v-model="rules.oddHourEnabled" @change="activePreset = null"> Jam tidak wajar ({{ pad(rules.oddHourStart) }}.00-{{ pad(rules.oddHourEnd) }}.00)</label>
              <strong>+{{ activeWeights.oddHour }}</strong>
            </div>
            <div class="pg-signal-row">
              <label><input type="checkbox" v-model="rules.newDeviceEnabled" @change="activePreset = null"> Perangkat baru</label>
              <strong>+{{ activeWeights.newDevice }}</strong>
            </div>
            <div class="pg-signal-row">
              <label><input type="checkbox" v-model="rules.rapidRoundTripEnabled" @change="activePreset = null"> Dana masuk lalu keluar lagi</label>
              <span class="pg-signal-param">dalam <input type="number" min="1" max="120" v-model.number="rules.rapidRoundTripMaxMinutes" @input="activePreset = null" class="pg-inline-num"> menit</span>
              <strong>+{{ activeWeights.rapidRoundTrip }}</strong>
            </div>
            <div class="pg-signal-row">
              <label><input type="checkbox" v-model="rules.fanOutEnabled" @change="activePreset = null"> 1 rekening ke banyak rekening</label>
              <span class="pg-signal-param">lebih dari <input type="number" min="1" max="100" v-model.number="rules.fanOutMaxAccounts" @input="activePreset = null" class="pg-inline-num"> rekening dalam <input type="number" min="1" max="3600" v-model.number="rules.fanOutWindowSeconds" @input="activePreset = null" class="pg-inline-num"> detik</span>
              <strong>+{{ activeWeights.fanOut }}</strong>
            </div>
            <div class="pg-signal-row">
              <label><input type="checkbox" v-model="rules.fanInEnabled" @change="activePreset = null"> Banyak rekening ke 1 rekening</label>
              <span class="pg-signal-param">lebih dari <input type="number" min="1" max="100" v-model.number="rules.fanInMaxAccounts" @input="activePreset = null" class="pg-inline-num"> rekening dalam <input type="number" min="1" max="3600" v-model.number="rules.fanInWindowSeconds" @input="activePreset = null" class="pg-inline-num"> detik</span>
              <strong>+{{ activeWeights.fanIn }}</strong>
            </div>
            <div class="pg-signal-row">
              <label><input type="checkbox" v-model="rules.fanMeshEnabled" @change="activePreset = null"> Banyak rekening ke banyak rekening</label>
              <span class="pg-signal-param">lebih dari <input type="number" min="1" max="100" v-model.number="rules.fanMeshMaxAccounts" @input="activePreset = null" class="pg-inline-num"> rekening dalam <input type="number" min="1" max="3600" v-model.number="rules.fanMeshWindowSeconds" @input="activePreset = null" class="pg-inline-num"> detik</span>
              <strong>+{{ activeWeights.fanMesh }}</strong>
            </div>
            <div class="pg-signal-row">
              <label><input type="checkbox" v-model="rules.smallRepeatEnabled" @change="activePreset = null"> Nominal kecil berulang</label>
              <span class="pg-signal-param">di bawah Rp<input type="number" min="10000" step="10000" v-model.number="rules.smallRepeatMaxAmount" @input="activePreset = null" class="pg-inline-num wide"> lebih dari <input type="number" min="1" max="500" v-model.number="rules.smallRepeatMinCount" @input="activePreset = null" class="pg-inline-num"> kali</span>
              <strong>+{{ activeWeights.smallRepeat }}</strong>
            </div>
            <div class="pg-signal-row">
              <label><input type="checkbox" v-model="rules.dormantEnabled" @change="activePreset = null"> Rekening dormant tiba-tiba aktif</label>
              <span class="pg-signal-param">tidak aktif lebih dari <input type="number" min="1" max="3650" v-model.number="rules.dormantMinDays" @input="activePreset = null" class="pg-inline-num"> hari</span>
              <strong>+{{ activeWeights.dormantBurst }}</strong>
            </div>
            <div class="pg-signal-row">
              <label><input type="checkbox" v-model="rules.pairEnabled" @change="activePreset = null"> 1 rekening ke 1 rekening berulang</label>
              <span class="pg-signal-param">lebih dari <input type="number" min="1" max="500" v-model.number="rules.pairMaxCount" @input="activePreset = null" class="pg-inline-num"> kali dalam <input type="number" min="1" max="3600" v-model.number="rules.pairWindowSeconds" @input="activePreset = null" class="pg-inline-num"> detik</span>
              <strong>+{{ activeWeights.pairRepeat }}</strong>
            </div>
          </div>
          <div class="pg-hours" v-if="rules.oddHourEnabled">
            <span class="pg-hours-title">Rentang jam tidak wajar</span>
            <div class="pg-hours-row">
              <label>Mulai pukul <input type="number" min="0" max="23" v-model.number="rules.oddHourStart" @input="activePreset = null">.00</label>
              <span class="pg-hours-sep">sampai</span>
              <label>pukul <input type="number" min="0" max="23" v-model.number="rules.oddHourEnd" @input="activePreset = null">.00</label>
              <strong class="pg-hours-score">+{{ activeWeights.oddHour }} skor</strong>
            </div>
            <span class="pg-channel-note">Transaksi di rentang jam ini dapat +{{ activeWeights.oddHour }} skor. Bawaan 00.00-05.00, preset Ketat memakai 22.00-06.00.</span>
          </div>
          <p class="sej-copy pg-note">Penerima baru selalu menyumbang +{{ activeWeights.beneficiaryNew }}. Di dunia nyata sinyalnya ratusan, tapi rasa trade-off-nya sama.</p>
        </article>

        <article class="sej-panel">
          <div class="sej-head"><h3>Hasilnya</h3><span class="sej-chip">presisi {{ pct(result.precision) }}</span></div>
          <div class="pg-matrix">
            <div class="pg-cell good"><label>Fraud tertangkap (TP)</label><strong>{{ result.tp }}</strong></div>
            <div class="pg-cell bad"><label>Fraud lolos (FN)</label><strong>{{ result.fn }}</strong></div>
            <div class="pg-cell warn"><label>Sah terblokir (FP)</label><strong>{{ result.fp }}</strong></div>
            <div class="pg-cell neutral"><label>Sah lolos (TN)</label><strong>{{ result.tn }}</strong></div>
          </div>
          <div class="pg-money">
            <div><label>Estimasi kerugian dicegah</label><strong>{{ formatRupiah(result.preventedLoss) }}</strong><span>total nominal fraud yang terblokir</span></div>
            <div><label>Estimasi kerugian lolos</label><strong>{{ formatRupiah(result.escapedLoss) }}</strong><span>total nominal fraud yang tidak tertangkap</span></div>
          </div>

          <div class="pg-precision-note">
            <strong>Kenapa presisinya {{ pct(result.precision) }}?</strong>
            <p>Presisi adalah fraud tertangkap dibagi semua yang terblokir. Rule-mu memblokir {{ result.tp + result.fp }} transaksi: {{ result.tp }} di antaranya fraud beneran, {{ result.fp }} nasabah sah yang ikut kena. Jadi {{ result.tp }} dibagi {{ result.tp + result.fp }} sama dengan {{ pct(result.precision) }}. Artinya dari tiap 100 transaksi yang diblokir rule ini, sekitar {{ Math.round(result.precision * 100) }} adalah fraud dan {{ 100 - Math.round(result.precision * 100) }} adalah nasabah sah yang akan komplain.</p>
            <p v-if="serviceOffChannels.length">Service {{ serviceOffChannels.join(', ') }} sedang dinonaktifkan pada jam tertentu. Itu memblokir semua transaksi di jam tersebut tanpa memilah perilaku, jadi nasabah sah di jam itu ikut terblokir dan presisi turun, sementara fraud jam ganjil umumnya sudah tertangkap rule skor biasa. Mematikan service masuk akal di kanal yang memang tidak punya kebutuhan bisnis di jam itu, misalnya corporate di luar jam kerja.</p>
            <p v-else>Presisi naik bila nasabah sah yang terblokir berkurang tanpa kehilangan fraud, misalnya garis blokir dinaikkan atau bobot sinyal yang sering menimpa nasabah sah diturunkan. Presisi turun bila rule memblokir makin banyak transaksi tanpa memilah, misalnya garis blokir terlalu rendah atau service kanal dimatikan di jam nasabahnya masih aktif.</p>
          </div>

          <h4 class="pg-subtitle">Kurva trade-off skor minimum</h4>
          <p class="pg-curve-guide">Cara baca: ke kanan artinya skor minimum untuk blokir makin tinggi, jadi blokirnya makin longgar. Ke atas artinya persentasenya makin besar. Makin ke kanan, nasabah sah yang ikut terblokir turun, tapi fraud yang tertangkap juga ikut turun. Titik adalah posisi kenopmu sekarang.</p>
          <svg class="pg-curve" viewBox="0 0 320 196" role="img" aria-label="Kurva persentase fraud tertangkap dan persentase nasabah sah terblokir terhadap skor risiko minimum untuk blokir">
            <text x="34" y="10" class="pg-axis-title">Persentase</text>
            <line x1="34" y1="26" x2="34" y2="150" class="pg-axis" />
            <line x1="34" y1="150" x2="310" y2="150" class="pg-axis" />
            <polyline :points="curvePoints('detectionRate')" class="pg-line det" fill="none" />
            <polyline :points="curvePoints('falsePositiveRatio')" class="pg-line fpr" fill="none" />
            <circle :cx="markerX" :cy="markerY('detectionRate')" r="4" class="pg-dot det" />
            <circle :cx="markerX" :cy="markerY('falsePositiveRatio')" r="4" class="pg-dot fpr" />
            <text x="2" y="30" class="pg-axis-label">100%</text>
            <text x="8" y="152" class="pg-axis-label">0%</text>
            <text x="34" y="166" class="pg-axis-label">0 - blokir semua</text>
            <text x="310" y="166" text-anchor="end" class="pg-axis-label">100 - hampir tidak blokir</text>
            <text x="172" y="184" text-anchor="middle" class="pg-axis-title">Skor risiko minimum untuk blokir</text>
          </svg>
          <div class="pg-legend">
            <span><i class="pg-swatch det"></i>Hijau: fraud tertangkap</span>
            <span><i class="pg-swatch fpr"></i>Oranye: nasabah sah ikut terblokir</span>
            <span>Titik: posisi kamu sekarang</span>
          </div>
        </article>
      </div>


      <div class="sej-grid two">
        <article class="sej-panel">
          <div class="sej-head"><h3>Contoh yang terblokir</h3><span class="sej-chip">{{ result.blocked.length }} transaksi</span></div>
          <div class="sej-cards">
            <div v-for="tx in result.blocked.slice(0, 6)" :key="tx.id" class="sej-card">
              <div class="sej-card-top"><span class="sej-icon"><i class="fas fa-ban"></i></span><span>{{ tx.id }} - skor {{ tx.score }}</span></div>
              <strong>{{ formatRupiah(tx.amount) }} - {{ patternLabel(tx) }}</strong>
              <p>{{ tx.channel }}, jam {{ pad(tx.hour) }}.00, {{ velocityLabel(tx) }}{{ tx.newDevice ? ', perangkat baru' : '' }}{{ tx.beneficiaryNew ? ', penerima baru' : '' }}.</p>
            </div>
            <p v-if="!result.blocked.length" class="sej-copy">Tidak ada yang terblokir. Rule se-longgar ini sama saja tidak punya pagar.</p>
          </div>
        </article>
        <article class="sej-panel">
          <div class="sej-head"><h3>Fraud yang lolos</h3><span class="sej-chip">{{ result.escaped.length }} transaksi</span></div>
          <div class="sej-cards">
            <div v-for="tx in result.escaped.slice(0, 6)" :key="tx.id" class="sej-card">
              <div class="sej-card-top"><span class="sej-icon"><i class="fas fa-ghost"></i></span><span>{{ tx.id }} - skor {{ tx.score }}</span></div>
              <strong>{{ formatRupiah(tx.amount) }} - {{ patternLabel(tx) }}</strong>
              <p>{{ tx.channel }}, jam {{ pad(tx.hour) }}.00, {{ velocityLabel(tx) }}{{ tx.newDevice ? ', perangkat baru' : '' }}{{ tx.beneficiaryNew ? ', penerima baru' : '' }}. Di bawah ambang, jadi lewat.</p>
            </div>
            <p v-if="!result.escaped.length" class="sej-copy">Tidak ada fraud yang lolos. Cek harga friksinya di panel hasil sebelum merayakan.</p>
          </div>
        </article>
      </div>

      <article class="sej-panel" id="dummy-sampling">
        <div class="sej-head"><h3>Dummy Sampling</h3><span class="sej-chip">seed {{ seed }}</span></div>
        <p class="sej-copy">Setelah rule FDS-mu ditentukan di atas, unduh dummy sampling-nya: 15.000 transaksi dari aliran ini lengkap dengan rekening dummy asal dan tujuan, label mana yang asli dan mana yang fraud, pola fraud-nya, plus skor risiko dan keputusan blokir atau lolos menurut rule yang baru kamu pasang. Ini sampling kasusnya, buka di Excel, saring yang fraud, dan lihat sendiri seperti apa transaksi yang tertangkap dan yang lolos dari rule-mu.</p>
        <div class="pg-export">
          <button type="button" class="pg-reseed" @click="exportTransactions('csv')"><i class="fas fa-file-csv"></i> Export dummy sampling (CSV)</button>
          <button type="button" class="pg-reseed" @click="exportTransactions('json')"><i class="fas fa-file-code"></i> Export dummy sampling (JSON)</button>
        </div>
      </article>

      <article class="sej-panel">
        <div class="sej-head"><h3>Kenapa tidak ada ambang sempurna</h3></div>
        <p class="sej-copy">Karena distribusi nasabah sah dan penipu itu tumpang tindih. Nasabah yang baru ganti HP lalu transfer besar tengah malam untuk keperluan keluarga terlihat persis seperti account takeover. Penipu yang sabar, nominal kecil, jam wajar, terlihat persis seperti nasabah biasa. Setiap ambang hanya memilih kesalahan mana yang lebih rela ditanggung: kerugian fraud, atau friksi dan komplain nasabah sah.</p>
        <p class="sej-copy">Itulah kenapa FDS sungguhan tidak berhenti di rule. Skor menengah masuk antrean analis, bukan langsung diblokir. Feedback dari keputusan analis menggeser ambang dari waktu ke waktu. Dan metriknya selalu dibaca berpasangan, detection rate bersama false positive ratio, tidak pernah sendirian. Lanjut baca di <router-link to="/anti-fraud">modul Anti-Fraud</router-link>, terutama topik alert tuning dan metrik yang sehat.</p>
      </article>
    </div>
  </div>
</template>

<script>
import {
  generateTransactions,
  evaluateRules,
  tradeoffCurve,
  formatRupiah,
  PRESETS,
  PATTERN_LABELS,
  CHANNELS,
  DEFAULT_RULES,
  DEFAULT_WEIGHTS,
  DEFAULT_CHANNEL_RULES,
  transactionsToCsv,
  transactionsToJson,
} from '../services/fdsPlaygroundService';

export default {
  name: 'FdsPlayground',
  data() {
    return {
      seed: 42,
      presets: PRESETS,
      weightChannel: 'Mobile Banking',
      activePreset: 'seimbang',
      rules: { ...DEFAULT_RULES, ...PRESETS.seimbang.rules, channels: [...CHANNELS], weights: { ...DEFAULT_WEIGHTS }, channelRules: JSON.parse(JSON.stringify(DEFAULT_CHANNEL_RULES)) },
      channelOptions: CHANNELS,
      transactions: generateTransactions(42),
    };
  },
  computed: {
    presetResults() {
      const out = {};
      for (const key of Object.keys(PRESETS)) {
        const preset = PRESETS[key].rules;
        const channelRules = {};
        for (const channel of CHANNELS) {
          channelRules[channel] = key === 'seimbang'
            ? { ...DEFAULT_CHANNEL_RULES[channel] }
            : { amountThreshold: preset.amountThreshold, velocityLimit: preset.velocityLimit, velocityUnit: preset.velocityUnit || 'hour', serviceOffEnabled: false, serviceOffStart: 0, serviceOffEnd: 5 };
        }
        out[key] = evaluateRules(this.transactions, { ...DEFAULT_RULES, ...preset, channels: [...CHANNELS], channelRules, channelWeights: {} });
      }
      return out;
    },
    channelCounts() {
      const counts = {};
      for (const channel of CHANNELS) counts[channel] = 0;
      for (const tx of this.transactions) counts[tx.channel] = (counts[tx.channel] || 0) + 1;
      return counts;
    },
    result() {
      return evaluateRules(this.transactions, this.rules);
    },
    curve() {
      return tradeoffCurve(this.transactions, this.rules);
    },
    selectedWeights() {
      if (!this.rules.channelWeights) this.rules.channelWeights = {};
      if (!this.rules.channelWeights[this.weightChannel]) {
        this.rules.channelWeights[this.weightChannel] = { ...DEFAULT_WEIGHTS, ...(this.rules.weights || {}) };
      }
      return this.rules.channelWeights[this.weightChannel];
    },
    serviceOffChannels() {
      return this.channelOptions.filter((channel) => this.rules.channelRules?.[channel]?.serviceOffEnabled);
    },
    weightTotal() {
      const w = this.rules.scoringMode === 'manual' ? this.selectedWeights : this.activeWeights;
      return w.amountOver + w.velocityOver + w.newDevice + w.beneficiaryNew + w.oddHour + (w.rapidRoundTrip || 0) + (w.fanOut || 0) + (w.fanIn || 0) + (w.fanMesh || 0) + (w.smallRepeat || 0) + (w.dormantBurst || 0) + (w.pairRepeat || 0);
    },
    activeWeights() {
      return this.rules.scoringMode === 'manual'
        ? { ...DEFAULT_WEIGHTS, ...(this.rules.weights || {}) }
        : DEFAULT_WEIGHTS;
    },
    markerX() {
      return 34 + (this.rules.minRiskScore / 100) * 276;
    },
  },
  methods: {
    formatRupiah,
    pct(value) {
      return `${(value * 100).toFixed(1).replace('.', ',')}%`;
    },
    pad(hour) {
      return String(hour).padStart(2, '0');
    },
    setChannelAmount(channel, value) {
      const juta = Math.min(500, Math.max(1, Number(value) || 1));
      this.rules.channelRules[channel].amountThreshold = juta * 1000000;
      this.activePreset = null;
    },
    setAmountThresholdJuta(value) {
      const juta = Math.min(500, Math.max(1, Number(value) || 1));
      this.rules.amountThreshold = juta * 1000000;
      this.activePreset = null;
    },
    setScoringMode(mode) {
      this.rules.scoringMode = mode;
      if (!this.rules.weights) this.rules.weights = { ...DEFAULT_WEIGHTS };
      this.activePreset = null;
    },
    resetWeights() {
      this.rules.weights = { ...DEFAULT_WEIGHTS };
      if (this.rules.channelWeights) this.rules.channelWeights[this.weightChannel] = { ...DEFAULT_WEIGHTS };
      this.activePreset = null;
    },
    setVelocityUnit(unit) {
      if (this.rules.velocityUnit === unit) return;
      this.rules.velocityUnit = unit;
      this.rules.velocityLimit = unit === 'day'
        ? Math.min(100, this.rules.velocityLimit * 4)
        : Math.max(1, Math.round(this.rules.velocityLimit / 4));
      this.activePreset = null;
    },
    velocityLabel(tx) {
      return this.rules.velocityUnit === 'day'
        ? `${tx.velocityPerDay}x/hari`
        : `${tx.velocityPerHour}x/jam`;
    },
    channelCount(channel) {
      return this.transactions.filter((tx) => tx.channel === channel).length;
    },
    patternLabel(tx) {
      return PATTERN_LABELS[tx.pattern] || tx.pattern;
    },
    presetResult(key) {
      const rules = { ...DEFAULT_RULES, ...PRESETS[key].rules, channels: [...CHANNELS] };
      return evaluateRules(this.transactions, rules);
    },
    presetSettings(preset) {
      const r = { ...DEFAULT_RULES, ...preset.rules };
      const jam = r.oddHourEnabled ? `jam tidak wajar ${this.pad(r.oddHourStart)}.00-${this.pad(r.oddHourEnd)}.00` : 'jam tidak wajar mati';
      const perangkat = r.newDeviceEnabled ? 'perangkat baru nyala' : 'perangkat baru mati';
      return `Isinya: ambang nominal ${formatRupiah(r.amountThreshold)}, velocity ${r.velocityLimit}x per jam, ${jam}, ${perangkat}, garis blokir ${r.minRiskScore}.`;
    },
    applyPreset(key) {
      this.activePreset = key;
      const preset = PRESETS[key].rules;
      const channelRules = {};
      for (const channel of CHANNELS) {
        channelRules[channel] = key === 'seimbang'
          ? { ...DEFAULT_CHANNEL_RULES[channel] }
          : { amountThreshold: preset.amountThreshold, velocityLimit: preset.velocityLimit, velocityUnit: preset.velocityUnit || 'hour', serviceOffEnabled: false, serviceOffStart: 0, serviceOffEnd: 5 };
      }
      this.rules = { ...DEFAULT_RULES, ...preset, channels: [...CHANNELS], scoringMode: 'auto', weights: { ...DEFAULT_WEIGHTS }, channelRules, channelWeights: {} };
    },
    reseed() {
      this.seed = (this.seed * 9301 + 49297) % 233280;
      this.transactions = generateTransactions(this.seed);
    },
    exportTransactions(format) {
      const isCsv = format === 'csv';
      const content = isCsv
        ? transactionsToCsv(this.transactions, this.rules, this.seed)
        : transactionsToJson(this.transactions, this.rules, this.seed);
      const blob = new Blob([content], { type: isCsv ? 'text/csv;charset=utf-8' : 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `dummy-sampling-fds-seed-${this.seed}.${format}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    },
    curvePoints(field) {
      return this.curve
        .map((point) => `${34 + (point.minRiskScore / 100) * 276},${150 - point[field] * 124}`)
        .join(' ');
    },
    markerY(field) {
      const point = this.curve.find((p) => p.minRiskScore === this.rules.minRiskScore)
        || this.curve[this.curve.length - 1];
      return 150 - point[field] * 124;
    },
  },
};
</script>

<style scoped>
.sej-page{--ink:#14263b;--muted:#5c6776;--line:rgba(20,38,59,.1);--shell:linear-gradient(180deg,#f6f1e8 0%,#edf5f4 100%);color:var(--ink);padding:.25rem;border-radius:32px;background:var(--shell)}
.sej-shell{display:grid;gap:1rem}
.sej-hero{display:grid;grid-template-columns:1.55fr .9fr;gap:1.2rem;align-items:stretch;padding:1.45rem;border-radius:28px;overflow:hidden;position:relative;background:radial-gradient(circle at top right,rgba(247,208,156,.86),transparent 30%),radial-gradient(circle at bottom left,rgba(155,214,205,.68),transparent 28%),linear-gradient(135deg,#17324d 0%,#1f4d6f 48%,#f2e0bf 100%);box-shadow:0 20px 44px rgba(15,23,42,.09)}
.sej-hero>*{position:relative;z-index:1}
.sej-kicker{display:inline-flex;align-items:center;gap:.45rem;padding:.35rem .7rem;border-radius:999px;background:rgba(255,250,242,.18);color:rgba(255,250,242,.92);font-size:.75rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em}
.sej-title{margin:1rem 0 .7rem;color:#fffaf2;font-size:clamp(2rem,3.8vw,3rem);font-weight:800;line-height:1.04}
.sej-lede{margin:0;max-width:700px;color:rgba(255,250,242,.82);line-height:1.7}
.sej-metrics{display:grid;grid-template-columns:repeat(4,1fr);gap:.65rem;margin-top:1.1rem}
.sej-metric,.sej-side,.sej-panel{border:1px solid var(--line);background:linear-gradient(180deg,rgba(255,251,245,.98) 0%,rgba(246,251,252,.98) 100%);box-shadow:0 14px 28px rgba(15,23,42,.05)}
.sej-metric{padding:.68rem .74rem;border-radius:16px;background:rgba(255,250,242,.12);border-color:rgba(255,255,255,.18);min-height:96px;display:flex;flex-direction:column}
.sej-metric label,.sej-side label{display:block;font-size:.72rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em}
.sej-metric label{color:rgba(255,250,242,.7);margin-bottom:.35rem}
.sej-metric strong{display:block;color:#fffaf2;font-size:1.5rem;font-weight:800;line-height:1}
.sej-metric span{display:block;margin-top:.34rem;color:rgba(255,250,242,.72);font-size:.76rem}
.sej-side-stack{display:grid;gap:.85rem}
.sej-side{padding:.8rem .86rem;border-radius:18px;background:rgba(255,250,242,.78);border-color:rgba(255,255,255,.24)}
.sej-side label{color:var(--muted);margin-bottom:.4rem}
.sej-side p{margin:.55rem 0 0;color:var(--muted);line-height:1.55;font-size:.84rem}
.sej-grid{display:grid;gap:1rem}
.sej-grid.two{grid-template-columns:1.06fr .94fr}
.sej-panel{padding:1rem;border-radius:20px}
.sej-head{display:flex;align-items:center;justify-content:space-between;gap:.85rem;margin-bottom:.7rem}
.sej-head h3{margin:0;font-size:.98rem;font-weight:800}
.sej-chip{display:inline-flex;align-items:center;padding:.24rem .52rem;border-radius:999px;background:rgba(20,38,59,.08);font-size:.7rem;font-weight:700}
.sej-copy{margin:0 0 .85rem;color:var(--muted);line-height:1.6;font-size:.84rem}
.sej-cards{display:grid;gap:.65rem;grid-template-columns:repeat(2,1fr)}
.sej-card{display:block;width:100%;padding:.76rem .8rem;border-radius:16px;border:1px solid var(--line);background:rgba(255,255,255,.75);text-align:left}
.sej-card-top{display:flex;align-items:center;justify-content:space-between;gap:.55rem;color:var(--muted);font-size:.64rem;text-transform:uppercase;letter-spacing:.06em;font-weight:700}
.sej-icon{width:1.9rem;height:1.9rem;display:inline-flex;align-items:center;justify-content:center;border-radius:12px;background:rgba(20,78,114,.12);font-size:.8rem}
.sej-card strong{display:block;margin-top:.42rem;font-size:.86rem;font-weight:800}
.sej-card p{margin:.22rem 0 0;color:var(--muted);font-size:.72rem;line-height:1.4}
.pg-presets{display:grid;grid-template-columns:repeat(3,1fr);gap:.65rem}@media (max-width:991.98px){.pg-presets{grid-template-columns:1fr}}.pg-preset span{display:block;margin-top:.35rem;font-size:.78rem;line-height:1.5;color:var(--muted)}.pg-preset-settings{font-weight:700;color:var(--ink)!important}.pg-preset-result{border-top:1px solid var(--line);padding-top:.45rem}
.pg-preset{display:block;width:100%;padding:.55rem .7rem;border-radius:14px;border:1px solid var(--line);background:rgba(255,255,255,.75);text-align:left;cursor:pointer}
.pg-preset.active{border-color:rgba(15,118,110,.45);background:rgba(238,245,245,.9);box-shadow:0 10px 20px rgba(15,118,110,.1)}
.pg-preset strong{display:block;font-size:.86rem;font-weight:800;color:var(--ink)}
.pg-preset span{display:block;margin-top:.1rem;color:var(--muted);font-size:.74rem;line-height:1.4}
.pg-export{display:flex;flex-wrap:wrap;gap:.45rem;margin-top:.45rem}.pg-export p{flex-basis:100%}.pg-reseed{margin-top:.6rem;padding:.5rem .8rem;border-radius:999px;border:1px solid var(--line);background:#fff;font-weight:700;font-size:.8rem;cursor:pointer}
.pg-control{margin-bottom:1rem}
.pg-control label{display:flex;justify-content:space-between;font-size:.84rem;font-weight:700;margin-bottom:.3rem}
.pg-control input[type=range]{width:100%}
.pg-control span{display:block;color:var(--muted);font-size:.74rem;margin-top:.2rem}
.pg-channel-pick{flex-wrap:wrap}.pg-unit{display:inline-flex;gap:.35rem;margin:.35rem 0}.pg-unit button{border:1px solid var(--line);background:rgba(255,255,255,.75);border-radius:999px;padding:.28rem .8rem;font-size:.78rem;font-weight:700;cursor:pointer}.pg-unit button.active{background:#17324d;color:#fff;border-color:#17324d}
.pg-channels{margin-top:.8rem}.pg-channel-rows{display:grid;gap:.5rem;margin:.5rem 0}.pg-channel-row{border:1px solid var(--line);border-radius:12px;padding:.55rem .7rem}.pg-channel-row.off{opacity:.45}.pg-channel-row .pg-toggle span{color:var(--muted);font-size:.72rem}.pg-channel-bounds{display:flex;flex-wrap:wrap;gap:.8rem;margin-top:.45rem}.pg-channel-bounds label{display:flex;align-items:center;gap:.35rem;font-size:.78rem;font-weight:600}.pg-channel-bounds input,.pg-channel-bounds select{padding:.28rem .45rem;border:1px solid var(--line);border-radius:8px;font-weight:700}.pg-channel-bounds input{width:4.5rem}.pg-channels-label{display:block;font-weight:700;font-size:.85rem;margin-bottom:.45rem}.pg-channel-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:.45rem}.pg-channel{justify-content:flex-start}.pg-channel span{margin-left:auto;color:var(--muted);font-size:.72rem}.pg-channel-note{display:block;margin-top:.45rem;color:var(--muted);font-size:.75rem;line-height:1.45}
.pg-scoring{margin:.8rem 0}.pg-bounds{display:grid;grid-template-columns:1fr 1fr;gap:.6rem;margin:.5rem 0 .8rem}.pg-bounds>label{display:flex;flex-direction:column;gap:.35rem;font-size:.82rem;font-weight:700}.pg-bound-input{display:flex;align-items:center;gap:.4rem;font-weight:600}.pg-bound-input input,.pg-bound-input select{padding:.35rem .5rem;border:1px solid var(--line);border-radius:8px;font-weight:700}.pg-bound-input input{width:5.5rem}.pg-bounds .pg-channel-note{grid-column:1/3}@media (max-width:575.98px){.pg-bounds{grid-template-columns:1fr}.pg-bounds .pg-channel-note{grid-column:1}}.pg-weights{border:1px solid var(--line);border-radius:14px;overflow:hidden;margin:.6rem 0;background:rgba(255,255,255,.55)}.pg-weight-head,.pg-weight-row,.pg-weight-total{display:grid;grid-template-columns:8.5rem 1fr 1fr;align-items:center;gap:.6rem;padding:.5rem .75rem}.pg-weight-head{background:rgba(15,118,110,.08);font-size:.7rem;font-weight:800;letter-spacing:.05em;text-transform:uppercase;color:var(--muted)}.pg-weight-head span:last-child{grid-column:2/4;text-align:right}.pg-weight-row{border-top:1px solid var(--line);font-size:.82rem}.pg-weight-row>span{font-weight:700}.pg-weight-row label{display:flex;align-items:center;justify-content:flex-end;gap:.45rem;color:var(--muted);font-size:.76rem;font-weight:600}.pg-weight-row.single label{grid-column:2/4}.pg-weight-row input{width:4rem;padding:.3rem .45rem;border:1px solid var(--line);border-radius:8px;text-align:right;font-weight:700}.pg-weight-total{border-top:2px solid var(--line);background:rgba(15,118,110,.06);font-size:.82rem}.pg-weight-total span{grid-column:1/3;font-weight:700}.pg-weight-total strong{text-align:right}@media (max-width:575.98px){.pg-weight-head,.pg-weight-row,.pg-weight-total{grid-template-columns:1fr auto}.pg-weight-row label{grid-column:2}.pg-weight-row label:nth-of-type(2){grid-column:2}.pg-weight-row>span{grid-row:span 2}}
.pg-signals{border:1px solid var(--line);border-radius:14px;overflow:hidden;margin-bottom:.8rem;background:rgba(255,255,255,.55)}.pg-signal-head{display:flex;justify-content:space-between;padding:.5rem .75rem;background:rgba(15,118,110,.08);font-size:.7rem;font-weight:800;letter-spacing:.05em;text-transform:uppercase;color:var(--muted)}.pg-signal-row{display:grid;grid-template-columns:1fr auto 3rem;align-items:center;gap:.6rem;padding:.55rem .75rem;border-top:1px solid var(--line);font-size:.84rem}.pg-signal-row label{display:flex;align-items:center;gap:.5rem;font-weight:600;cursor:pointer}.pg-signal-param{display:flex;align-items:center;gap:.35rem;color:var(--muted);font-size:.78rem;font-weight:600;white-space:nowrap}.pg-signal-row>strong{text-align:right;background:rgba(15,118,110,.1);border-radius:999px;padding:.15rem .5rem;font-size:.78rem}@media (max-width:575.98px){.pg-signal-row{grid-template-columns:1fr 3rem}.pg-signal-param{grid-column:1/3;white-space:normal}}
.pg-inline-num.wide{width:6rem}.pg-inline-num{width:4rem;padding:.2rem .4rem;border:1px solid var(--line);border-radius:8px;font-weight:700}.pg-toggle{display:flex;gap:.5rem;align-items:center;font-size:.84rem;cursor:pointer}
.pg-hours{border:1px solid var(--line);border-radius:14px;padding:.7rem .85rem;margin-bottom:.8rem;background:rgba(255,255,255,.55)}.pg-hours-title{display:block;font-size:.82rem;font-weight:700;margin-bottom:.5rem}.pg-hours-row{display:flex;align-items:center;gap:.6rem;flex-wrap:wrap;font-size:.84rem}.pg-hours-row label{display:flex;align-items:center;gap:.4rem;font-weight:600}.pg-hours input{width:4rem;padding:.3rem .45rem;border-radius:8px;border:1px solid var(--line);font-weight:700;text-align:right}.pg-hours-sep{color:var(--muted)}.pg-hours-score{margin-left:auto;background:rgba(15,118,110,.1);border-radius:999px;padding:.2rem .65rem;font-size:.78rem}
.pg-note{margin-top:.4rem}
.pg-matrix{display:grid;grid-template-columns:repeat(2,1fr);gap:.65rem;margin-bottom:.9rem}
.pg-cell{display:block;padding:.7rem .8rem;border-radius:16px;border:1px solid var(--line)}
.pg-cell label{display:block;font-size:.7rem;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:var(--muted)}
.pg-cell strong{display:block;margin-top:.25rem;font-size:1.6rem;font-weight:800;line-height:1}
.pg-cell.good{background:rgba(15,118,110,.1)}
.pg-cell.bad{background:rgba(185,28,28,.09)}
.pg-cell.warn{background:rgba(217,119,6,.12)}
.pg-cell.neutral{background:rgba(20,38,59,.05)}
.pg-money{display:grid;grid-template-columns:repeat(2,1fr);gap:.65rem;margin-bottom:1rem}
.pg-money label{display:block;font-size:.7rem;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:var(--muted)}
.pg-money strong{display:block;margin-top:.25rem;font-size:1.05rem;font-weight:800}
.pg-money span{display:block;color:var(--muted);font-size:.7rem;margin-top:.15rem}
.pg-precision-note{border:1px solid var(--line);border-radius:14px;padding:.75rem .85rem;margin-bottom:1rem;background:rgba(15,118,110,.06)}.pg-precision-note strong{font-size:.86rem}.pg-precision-note p{margin:.4rem 0 0;color:var(--muted);font-size:.8rem;line-height:1.55}
.pg-subtitle{margin:0 0 .4rem;font-size:.86rem;font-weight:800}
.pg-curve{width:100%;height:auto}
.pg-axis{stroke:rgba(20,38,59,.25);stroke-width:1}
.pg-axis-label{font-size:9px;fill:var(--muted)}
.pg-axis-title{font-size:10px;font-weight:700;fill:var(--muted)}
.pg-curve-guide{margin:0 0 .5rem;color:var(--muted);line-height:1.55;font-size:.8rem}
.pg-line{stroke-width:2.5;stroke-linejoin:round}
.pg-line.det{stroke:#0f766e}
.pg-line.fpr{stroke:#d97706}
.pg-dot.det{fill:#0f766e}
.pg-dot.fpr{fill:#d97706}
.pg-legend{display:flex;flex-wrap:wrap;gap:1rem;color:var(--muted);font-size:.76rem;margin-top:.3rem}
.pg-swatch{display:inline-block;width:.8rem;height:.28rem;border-radius:999px;margin-right:.35rem;vertical-align:middle}
.pg-swatch.det{background:#0f766e}
.pg-swatch.fpr{background:#d97706}
@media (max-width:1199.98px){.sej-hero,.sej-grid.two,.sej-cards{grid-template-columns:1fr}.sej-metrics{grid-template-columns:repeat(2,1fr)}.pg-money{grid-template-columns:1fr}}
.sej-page,.sej-shell,.sej-hero,.sej-panel,.sej-grid,.sej-metrics,.sej-metric,.sej-side{box-sizing:border-box;min-width:0;max-width:100%}
.sej-title,.sej-lede,.sej-copy{overflow-wrap:break-word}
@media (max-width:575.98px){.sej-hero{padding:1rem;border-radius:20px}.sej-title{font-size:1.9rem}.sej-metrics{grid-template-columns:1fr 1fr;gap:.5rem}.sej-metric{padding:.7rem}.pg-channel-bounds{flex-direction:column;align-items:flex-start}.pg-weight-head,.pg-weight-row,.pg-weight-total{grid-template-columns:1fr}.pg-weight-row label{justify-content:space-between}}
[data-bs-theme="dark"] .sej-card,[data-bs-theme="dark"] .pg-preset{background:rgba(30,41,59,.6);border-color:rgba(255,255,255,.1)}
[data-bs-theme="dark"] .sej-panel{background:rgba(30,41,59,.55)}
</style>
