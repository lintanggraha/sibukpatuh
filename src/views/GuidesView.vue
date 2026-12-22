<template>
  <div class="guides-page">
    <header class="guides-hero">
      <div class="eyebrow"><i class="fas fa-compass"></i> Panduan Original SibukPatuh</div>
      <h1>Panduan Praktis Kepatuhan Siber untuk Tim Indonesia</h1>
      <p class="lead">
        Memindahkan pembacaan regulasi dan framework dari sekadar daftar kewajiban menjadi keputusan kerja yang dapat dijelaskan,
        diuji, dan dibuktikan kepada manajemen maupun auditor.
      </p>
      <div class="editorial-meta">
        <span><i class="fas fa-pen-nib"></i> Ditulis oleh Lintang, pengelola SibukPatuh</span>
        <span><i class="fas fa-calendar-check"></i> Ditinjau 22 Desember 2026</span>
        <span><i class="fas fa-clock"></i> Waktu baca sekitar 16 menit</span>
      </div>
    </header>

    <section class="trust-panel" aria-labelledby="why-title">
      <div>
        <p class="section-kicker">Mengapa halaman ini dibuat</p>
        <h2 id="why-title">Kerangka kerja baru bernilai ketika membantu orang mengambil langkah berikutnya.</h2>
      </div>
      <p>
        Ringkasan standar sering berhenti pada definisi. Panduan ini menambahkan interpretasi praktis: pertanyaan apa yang perlu
        diajukan, bukti apa yang perlu dikumpulkan, siapa pemilik prosesnya, dan bagaimana mengukur apakah kontrol benar-benar
        bekerja. Contoh di bawah adalah kerangka berpikir edukatif, bukan pengganti nasihat hukum atau dokumen regulator.
      </p>
    </section>

    <main class="guides-content">
      <article class="guide-article">
        <div class="article-number">01</div>
        <div>
          <p class="section-kicker">Dari aturan ke bukti</p>
          <h2>Cara membaca kewajiban supaya tidak berubah menjadi checklist kosong</h2>
          <p>
            Mulailah dengan memisahkan tiga lapisan yang sering tercampur: kewajiban, tujuan pengendalian, dan bukti. Kewajiban
            menjawab apa yang diminta; tujuan pengendalian menjelaskan risiko yang hendak dikurangi; bukti menunjukkan apakah
            organisasi benar-benar menjalankan proses tersebut. Satu kalimat regulasi dapat menghasilkan lebih dari satu bukti,
            dan satu bukti dapat mendukung beberapa kewajiban yang berhubungan.
          </p>
          <div class="step-grid">
            <div class="step-card"><strong>1. Pahami konteks</strong><span>Siapa subjeknya, aktivitas apa yang diatur, dan kapan kewajiban berlaku?</span></div>
            <div class="step-card"><strong>2. Rumuskan risiko</strong><span>Apa yang dapat gagal jika kewajiban tidak dijalankan atau hanya dijalankan di atas kertas?</span></div>
            <div class="step-card"><strong>3. Tentukan bukti</strong><span>Dokumen, konfigurasi, log, notulen, atau hasil pengujian apa yang dapat diverifikasi?</span></div>
            <div class="step-card"><strong>4. Tetapkan pemilik</strong><span>Siapa yang menjalankan, menyetujui, meninjau, dan memperbaiki kontrol tersebut?</span></div>
          </div>
        </div>
      </article>

      <article class="guide-article accent-teal">
        <div class="article-number">02</div>
        <div>
          <p class="section-kicker">Baseline yang dapat dipakai</p>
          <h2>Membangun baseline kontrol berdasarkan risiko, bukan jumlah item</h2>
          <p>
            Baseline yang baik tidak harus memuat seluruh kontrol yang pernah diterbitkan. Pilih kontrol yang paling relevan terhadap
            layanan, data, ancaman, dan kewajiban organisasi. Setelah itu, dokumentasikan alasan pemilihan, status penerapan, dan
            gap yang masih terbuka. Cara ini membuat diskusi manajemen lebih jujur: gap bukan sekadar warna merah, melainkan keputusan
            yang memiliki pemilik, tenggat, dan tingkat risiko.
          </p>
          <blockquote>
            Pertanyaan yang lebih berguna daripada “berapa persen sudah patuh?” adalah “risiko apa yang sudah dikurangi, dengan bukti
            apa, dan risiko apa yang masih diterima?”
          </blockquote>
          <p>
            Gunakan <router-link to="/checklist-tools">Checklist Tools</router-link> untuk mengorganisasi baseline, lalu gunakan
            <router-link to="/cross-mapping">Cross-Mapping</router-link> ketika perlu memahami tumpang tindih antara framework.
            Hasil alat tetap perlu ditinjau oleh orang yang memahami proses bisnis dan konteks teknis organisasi.
          </p>
        </div>
      </article>

      <article class="guide-article accent-indigo">
        <div class="article-number">03</div>
        <div>
          <p class="section-kicker">Memilih acuan</p>
          <h2>ISO, NIST, OWASP, OJK, dan BI tidak harus diperlakukan sebagai lima checklist terpisah</h2>
          <p>
            Framework memiliki fungsi yang berbeda. NIST CSF membantu menyusun bahasa risiko dan siklus pengelolaan; ISO 27001
            membantu membangun sistem manajemen; OWASP membantu memperinci keamanan aplikasi; sedangkan regulasi OJK dan BI membawa
            kewajiban sektoral yang harus dibaca dalam konteks layanan. Pemetaan silang seharusnya dipakai untuk menemukan hubungan,
            bukan untuk mengklaim bahwa dua kontrol memiliki arti yang identik.
          </p>
          <div class="comparison-table" role="table" aria-label="Cara menggunakan framework">
            <div class="table-row table-head" role="row"><span role="columnheader">Acuan</span><span role="columnheader">Pertanyaan utama</span><span role="columnheader">Output praktis</span></div>
            <div class="table-row" role="row"><span>NIST CSF</span><span>Bagaimana risiko dikelola dari Govern sampai Recover?</span><span>Bahasa risiko dan prioritas</span></div>
            <div class="table-row" role="row"><span>ISO 27001</span><span>Bagaimana sistem manajemen dan perbaikannya dibuktikan?</span><span>ISMS, proses, dan evidence</span></div>
            <div class="table-row" role="row"><span>OWASP</span><span>Bagaimana aplikasi diuji terhadap risiko teknis?</span><span>Requirement dan pengujian teknis</span></div>
            <div class="table-row" role="row"><span>OJK/BI</span><span>Kewajiban sektoral apa yang berlaku bagi organisasi?</span><span>Regulatory obligations</span></div>
          </div>
        </div>
      </article>

      <article class="guide-article accent-amber">
        <div class="article-number">04</div>
        <div>
          <p class="section-kicker">Rencana 30 hari</p>
          <h2>Mulai kecil, ukur, lalu perbaiki dengan ritme yang dapat dipertahankan</h2>
          <p>
            Untuk tim yang baru memulai, empat minggu pertama dapat dipakai untuk menghasilkan baseline yang dapat ditinjau tanpa
            berpura-pura bahwa semua risiko sudah selesai. Minggu pertama memetakan aset dan proses kritis; minggu kedua memilih
            kontrol prioritas; minggu ketiga mengumpulkan evidence dan menguji satu-dua kontrol; minggu keempat menyusun keputusan
            perbaikan, residual risk, serta agenda review berikutnya.
          </p>
          <div class="timeline">
            <div><strong>Minggu 1</strong><span>Inventarisasi layanan, data penting, pihak ketiga, dan skenario gangguan.</span></div>
            <div><strong>Minggu 2</strong><span>Susun prioritas berdasarkan dampak, kemungkinan, dan kewajiban yang berlaku.</span></div>
            <div><strong>Minggu 3</strong><span>Uji evidence, wawancarai pemilik proses, dan dokumentasikan gap yang terukur.</span></div>
            <div><strong>Minggu 4</strong><span>Sepakati rencana perbaikan, risk acceptance, metrik, dan tanggal review ulang.</span></div>
          </div>
        </div>
      </article>

      <article class="guide-article accent-teal">
        <div class="article-number">05</div>
        <div>
          <p class="section-kicker">Fraud detection di lapangan</p>
          <h2>Kenapa rule FDS yang terlalu longgar sama saja tidak punya FDS</h2>
          <p>
            Kesalahan paling umum saat menyusun rule fraud detection system adalah memperlakukan ambang nominal sebagai batas total.
            Ambang Rp20 juta per transfer dengan batas sepuluh transaksi per hari berarti satu rekening boleh mengeluarkan hampir
            Rp200 juta dalam sehari tanpa satu pun transaksi melewati ambang, cukup dengan memecah nominal sedikit di bawah batas.
            Pelaku yang memahami ambang akan selalu bekerja tepat di bawahnya, pola yang dikenal sebagai structuring. Karena itu
            FDS yang matang melapis tiga jenis batas sekaligus: ambang per transaksi untuk menangkap transfer besar sekali jalan,
            batas frekuensi atau velocity untuk menangkap pengurasan cepat, dan batas kumulatif per rekening per hari supaya totalnya
            yang dijaga, bukan hanya potongannya.
          </p>
          <p>
            Lapisan berikutnya adalah sinyal perilaku yang sulit dipalsukan manusia. Dana yang masuk lalu keluar lagi dalam hitungan
            menit adalah ciri rekening penampung, karena uang nasabah normal mengendap, dipakai belanja, atau membayar tagihan.
            Pola jaringan juga berbicara: satu rekening mengirim ke banyak rekening dalam hitungan detik, banyak rekening mengirim ke
            satu penampung, atau banyak ke banyak, semuanya tidak mungkin dilakukan manusia dengan tangan. Di Indonesia pola ini
            terlihat jelas pada deposit judi online, nominal kecil berulang dari banyak pengirim ke satu penampung, aktif malam sampai
            dini hari, dan pada rekening dormant yang tiba-tiba aktif dengan perangkat baru. Bank Indonesia dan PPATK berulang kali
            menyoroti ciri-ciri tersebut dalam publikasi mereka.
          </p>
          <p>
            Pelajaran terpentingnya adalah soal sebaran bobot. Satu sinyal dengan skor sangat besar membuat sistem rapuh dua arah:
            nasabah sah yang kebetulan menyentuh sinyal itu terblokir massal, dan pelaku yang berhasil menghindari satu sinyal itu
            membuat skornya runtuh. Sistem yang sehat menyebar bobot ke banyak sinyal kecil sehingga keputusan blokir lahir dari
            kombinasi, bukan satu pemicu. Pembaca bisa merasakan tarik-menariknya sendiri di
            <router-link to="/anti-fraud/playground">FDS Playground</router-link>, dan membaca pola-polanya di
            <router-link to="/anti-fraud">modul Anti-Fraud</router-link>.
          </p>
        </div>
      </article>

      <article class="guide-article accent-indigo">
        <div class="article-number">06</div>
        <div>
          <p class="section-kicker">Menit pertama insiden</p>
          <h2>Yang menentukan dana kembali atau hilang adalah jam pertama, bukan laporan minggu depan</h2>
          <p>
            Dalam fraud perbankan, uang bergerak dalam hitungan menit melewati rekening penampung, dompet elektronik, lalu penarikan
            tunai. Setiap perpindahan membuat penelusuran lebih panjang dan peluang pemulihan lebih kecil. Karena itu kualitas respons
            tidak diukur dari seberapa rapi laporan akhirnya, melainkan dari seberapa cepat tim mengenali alert yang benar, membekukan
            jalur dana, dan berkoordinasi dengan bank penerima. Indonesia Anti-Scam Centre mencatat sebagian besar korban melapor lebih
            dari dua belas jam setelah kejadian, dan keterlambatan itulah yang membuat banyak dana tidak kembali.
          </p>
          <p>
            Praktiknya, tim operasi membutuhkan tiga hal sebelum insiden terjadi, bukan sesudahnya. Pertama, jalur eskalasi yang jelas
            dengan nama dan nomor yang hidup di luar jam kerja, termasuk kontak bank penerima dan kanal pelaporan resmi. Kedua, kewenangan
            yang sudah disepakati untuk memblokir sementara tanpa menunggu rapat, dengan batas nilai dan dokumentasi yang wajib menyusul.
            Ketiga, pencatatan sejak menit pertama: siapa menerima alert, kapan validasi dilakukan, keputusan apa yang diambil, dan
            koordinasi apa yang berjalan. Catatan itu yang membedakan organisasi yang belajar dari insiden dengan organisasi yang
            mengulanginya.
          </p>
          <p>
            Validasi manual tetap penting. Skor otomatis dari perangkat keamanan membantu memilah, tetapi keputusan akhir atas alert
            berdampak besar perlu mata manusia yang memahami konteks nasabah dan pola transaksinya. Otomatisasi yang baik mempercepat
            manusia, bukan menggantikan pertimbangannya.
          </p>
        </div>
      </article>

      <article class="guide-article accent-amber">
        <div class="article-number">07</div>
        <div>
          <p class="section-kicker">Risiko pihak ketiga</p>
          <h2>Vendor yang tidak bisa diaudit adalah risiko yang tidak bisa dikelola</h2>
          <p>
            Banyak insiden besar tidak berawal dari sistem inti, melainkan dari vendor, mitra, atau penyedia layanan yang terhubung ke
            dalamnya. Akses jarak jauh vendor, komponen perangkat lunak dari pihak ketiga, dan layanan cloud yang dikonfigurasi longgar
            adalah pintu yang sering luput karena dianggap urusan orang lain. Padahal bagi regulator dan nasabah, tanggung jawabnya
            tetap pada institusi yang memakai layanan itu.
          </p>
          <p>
            Mengelola risiko pihak ketiga mulai dari inventaris yang jujur: vendor apa saja yang menyentuh data atau sistem kritis,
            akses apa yang mereka pegang, dan apa yang terjadi bila mereka berhenti beroperasi besok. Setelah itu, kontrak perlu memuat
            hak audit, kewajiban pemberitahuan insiden dalam tenggat yang jelas, standar keamanan minimum, dan rencana keluar. Penilaian
            berkala kemudian menguji apakah janji di kontrak benar-benar berjalan, bukan sekadar menumpuk kuesioner yang dijawab vendor
            sendiri tanpa verifikasi.
          </p>
          <p>
            Prinsip yang sama berlaku untuk komponen open source. Setiap pustaka yang dipakai adalah kode pihak ketiga yang berjalan
            dengan hak akses aplikasi kita. Inventaris komponen, pemantauan kerentanan yang diketahui dieksploitasi, dan kebiasaan
            memperbarui adalah bagian dari tata kelola, bukan pekerjaan sampingan tim pengembang.
          </p>
        </div>
      </article>

      <article class="guide-article">
        <div class="article-number">08</div>
        <div>
          <p class="section-kicker">Membaca alert tanpa panik</p>
          <h2>Alert yang baik adalah alert yang bisa dijelaskan, bukan yang paling banyak</h2>
          <p>
            Tim keamanan yang tenggelam dalam ribuan alert per hari sebenarnya tidak sedang memantau apa pun, mereka hanya memindahkan
            antrean dari mesin ke manusia. Ukuran kesehatan sistem deteksi bukan jumlah alert yang dihasilkan, melainkan berapa persen
            alert yang berujung keputusan, berapa lama waktu dari alert sampai tindakan, dan berapa banyak kejadian nyata yang lolos
            tanpa alert sama sekali. Tiga angka itu memaksa tim jujur: presisi yang rendah berarti aturan terlalu berisik, waktu respons
            yang panjang berarti prosesnya yang macet, dan kejadian yang lolos berarti ada pola yang belum dikenal sistem.
          </p>
          <p>
            Menyetel aturan deteksi adalah pekerjaan yang tidak pernah selesai karena perilaku nasabah dan pelaku sama-sama berubah.
            Setiap aturan perlu pemilik, alasan keberadaan, dan tanggal tinjau ulang. Aturan yang tidak pernah menghasilkan keputusan
            dalam enam bulan patut dipertanyakan, sama seperti aturan yang menghasilkan seribu alert dan satu keputusan. Dokumentasikan
            perubahan ambang beserta alasannya, supaya enam bulan kemudian tim bisa menjawab kenapa angka itu dipilih, bukan sekadar
            mewarisi angka tanpa cerita.
          </p>
        </div>
      </article>

      <article class="guide-article accent-teal">
        <div class="article-number">09</div>
        <div>
          <p class="section-kicker">Data pribadi dalam praktik</p>
          <h2>UU PDP terasa nyata saat ada yang bertanya: data saya dipakai untuk apa?</h2>
          <p>
            Kepatuhan perlindungan data pribadi sering dibayangkan sebagai dokumen kebijakan yang panjang. Padahal ujian sebenarnya
            sederhana: ketika seorang nasabah bertanya data apa saja yang disimpan tentang dirinya, untuk tujuan apa, dibagikan ke siapa,
            dan bagaimana cara menghapusnya, apakah organisasi bisa menjawab dengan cepat dan akurat? Kalau jawabannya harus dicari
            berhari-hari ke banyak sistem, masalahnya bukan di dokumen, melainkan di inventaris data yang tidak pernah dibuat.
          </p>
          <p>
            Mulailah dari pemetaan aliran data untuk proses yang paling sensitif: data apa yang masuk, dari mana, disimpan di mana,
            siapa yang bisa mengakses, berapa lama disimpan, dan kapan dihapus. Dari peta itu lahir keputusan praktis: data yang tidak
            punya tujuan jelas berhenti dikumpulkan, akses yang tidak perlu dicabut, dan retensi yang selama ini tidak terbatas diberi
            batas. Prinsip minimisasi bukan slogan, melainkan cara paling murah mengurangi dampak kebocoran, karena data yang tidak
            disimpan tidak bisa bocor.
          </p>
          <p>
            Baca ringkasannya di <router-link to="/frameworks/uu-pdp-27-2022">modul UU PDP 27/2022</router-link>, lalu uji kesiapan tim
            dengan pertanyaan nasabah di atas dalam latihan tabletop berikutnya.
          </p>
        </div>
      </article>

      <article class="guide-article">
        <div class="article-number">10</div>
        <div>
          <p class="section-kicker">Rekening penampung</p>
          <h2>Rekening mule jarang terlihat seperti penjahat, ia terlihat seperti nasabah biasa yang tiba-tiba sibuk</h2>
          <p>
            Rekening penampung dana fraud hampir tidak pernah dibuka dengan niat jahat yang terlihat di formulir. Pemiliknya sering
            orang biasa yang meminjamkan identitasnya, tergiur imbalan kecil, atau tidak sadar rekeningnya dipakai orang lain.
            Karena itu menyaring mule hanya dari data pembukaan rekening hampir selalu gagal. Sinyal yang lebih jujur muncul dari
            perilaku: rekening yang lama diam tiba-tiba menerima banyak kiriman kecil dari pengirim berbeda, lalu meneruskannya
            keluar dalam hitungan menit, menyisakan saldo nyaris nol. Pola masuk dan keluar yang cepat, banyak lawan transaksi baru,
            dan aktivitas di jam yang tidak wajar adalah sidik jari yang sulit dipalsukan.
          </p>
          <p>
            Penanganannya juga tidak bisa hitam putih. Memblokir terlalu agresif menghukum nasabah yang sah, misalnya pedagang kecil
            yang memang menerima banyak pembayaran. Pendekatan yang masuk akal adalah berjenjang: pantau, beri skor, batasi
            sementara, lalu verifikasi dengan menghubungi pemiliknya. Coba sendiri pola banyak-ke-satu dan dana masuk-keluar cepat
            di <router-link to="/anti-fraud/playground">FDS Playground</router-link>, dan baca pola lengkapnya di
            <router-link to="/anti-fraud">modul Anti-Fraud</router-link>.
          </p>
        </div>
      </article>

      <article class="guide-article accent-indigo">
        <div class="article-number">11</div>
        <div>
          <p class="section-kicker">Patch yang tertunda</p>
          <h2>Setiap celah yang belum ditambal adalah utang, dan bunganya dibayar saat insiden</h2>
          <p>
            Alasan menunda patch hampir selalu masuk akal di permukaan: butuh waktu pengujian, operasional bisa terganggu, vendor
            belum menyetujui, jendela maintenance berikutnya masih jauh. Masalahnya, penyerang tidak peduli satu pun alasan itu.
            Mereka hanya butuh satu celah yang terbuka, dan gangguan operasional yang tadinya terjadwal dan terukur berubah menjadi
            gangguan yang tidak ada yang tahu kapan selesainya.
          </p>
          <p>
            Cara keluar dari lingkaran ini bukan memaksa semua patch masuk hari ini juga, melainkan membuat utangnya terlihat.
            Inventaris aset yang akurat, prioritas berdasarkan paparan dan eksploitasi nyata di lapangan, bukan hanya skor CVSS,
            serta batas waktu tambal yang disepakati untuk celah kritis yang sudah dieksploitasi. Ketika daftar utang itu dibaca
            manajemen setiap bulan dengan angka yang sama, keputusan menunda berhenti menjadi kebiasaan dan mulai menjadi pilihan
            yang harus dipertanggungjawabkan.
          </p>
        </div>
      </article>

      <article class="guide-article accent-amber">
        <div class="article-number">12</div>
        <div>
          <p class="section-kicker">Bukti, bukan klaim</p>
          <h2>Audit yang baik tidak bertanya apakah kontrol ada, tetapi apakah kontrol bekerja</h2>
          <p>
            Perbedaan antara organisasi yang patuh di atas kertas dan yang benar-benar terlindungi terletak pada satu pertanyaan:
            buktinya mana? Kebijakan kata sandi yang indah tidak berarti apa-apa jika akun administrator bersama masih dipakai
            bertahun-tahun. Prosedur pencabutan akses yang rapi tidak berguna jika mantan karyawan masih bisa masuk tiga bulan
            setelah resign. Auditor yang berpengalaman selalu menguji sampel nyata, bukan membaca dokumen saja.
          </p>
          <p>
            Kabar baiknya, tim yang menyiapkan bukti sepanjang tahun tidak pernah panik menjelang audit. Catat perubahan akses,
            simpan hasil tinjau berkala, dokumentasikan pengecualian beserta alasannya, dan uji pemulihan cadangan secara nyata,
            bukan hanya memastikan proses backup berjalan. Kepatuhan yang hidup seperti itu jauh lebih murah daripada kepatuhan
            musiman yang dikejar dalam dua minggu sebelum auditor datang.
          </p>
        </div>
      </article>
    </main>

    <section class="sources-panel" aria-labelledby="sources-title">
      <p class="section-kicker">Sumber untuk pendalaman</p>
      <h2 id="sources-title">Dokumen primer dan referensi yang menjadi titik mulai</h2>
      <p>
        SibukPatuh menyusun interpretasi edukatif dari sumber di bawah. Pembaca perlu membuka dokumen resmi yang berlaku sebelum
        mengambil keputusan kepatuhan, audit, sertifikasi, atau hukum.
      </p>
      <div class="source-links">
        <a href="https://www.nist.gov/cyberframework" target="_blank" rel="noopener noreferrer">NIST Cybersecurity Framework</a>
        <a href="https://owasp.org/www-project-application-security-verification-standard/" target="_blank" rel="noopener noreferrer">OWASP ASVS</a>
        <a href="https://www.cisa.gov/known-exploited-vulnerabilities-catalog" target="_blank" rel="noopener noreferrer">CISA KEV Catalog</a>
        <a href="https://www.ojk.go.id/" target="_blank" rel="noopener noreferrer">Otoritas Jasa Keuangan</a>
        <a href="https://www.bi.go.id/" target="_blank" rel="noopener noreferrer">Bank Indonesia</a>
      </div>
      <p class="source-note"><strong>Batasan editorial:</strong> halaman ini adalah analisis pembelajaran original SibukPatuh, bukan dokumen resmi dan bukan nasihat profesional individual.</p>
    </section>
  </div>
</template>

<script>
export default {
  name: 'GuidesView',
};
</script>

<style scoped>
.guides-page{max-width:none;margin:0;width:100%;padding:2.2rem 1rem 5rem;color:#172033}
.guides-hero{padding:2.8rem clamp(1.4rem,4vw,4.2rem);border-radius:30px;background:linear-gradient(135deg,#0f172a,#243b53 62%,#0f766e);color:#fff;box-shadow:0 24px 55px rgba(15,23,42,.2)}
.eyebrow,.section-kicker{font-size:.75rem;letter-spacing:.12em;text-transform:uppercase;font-weight:800}
.eyebrow{color:#99f6e4;margin-bottom:1rem}.guides-hero h1{max-width:820px;font-size:clamp(2rem,5vw,4rem);line-height:1.06;margin:0 0 1.2rem;letter-spacing:-.055em}.lead{max-width:800px;font-size:1.1rem;line-height:1.8;color:#dbeafe;margin:0}.editorial-meta{display:flex;gap:1rem;flex-wrap:wrap;margin-top:2rem;padding-top:1rem;border-top:1px solid rgba(255,255,255,.2);font-size:.82rem;color:#cbd5e1}.editorial-meta i{color:#99f6e4;margin-right:.35rem}
.trust-panel{display:grid;grid-template-columns:1fr 1.2fr;gap:2rem;align-items:start;margin:2rem 0;padding:2rem;border:1px solid #dbe5e8;border-radius:24px;background:#f5fbfa}.trust-panel h2,.sources-panel h2{font-size:clamp(1.4rem,3vw,2.25rem);line-height:1.15;margin:.4rem 0 0;letter-spacing:-.035em}.trust-panel p:last-child,.sources-panel>p:not(.section-kicker){line-height:1.85;color:#475569;margin:0}.section-kicker{color:#0f766e;margin:0}
.guides-content{display:grid;gap:1.4rem}.guide-article{display:grid;grid-template-columns:72px 1fr;gap:1.3rem;padding:2rem;border-radius:24px;background:#fff;border:1px solid #e5e7eb;box-shadow:0 14px 35px rgba(15,23,42,.06)}.article-number{font-size:1.45rem;font-weight:900;color:#0f766e}.guide-article h2{font-size:clamp(1.35rem,2.6vw,2.1rem);line-height:1.18;margin:.3rem 0 1rem;letter-spacing:-.035em}.guide-article p{line-height:1.85;color:#475569}.guide-article a{color:#0f766e;font-weight:800}.accent-teal{border-top:5px solid #0f766e}.accent-indigo{border-top:5px solid #4f46e5}.accent-amber{border-top:5px solid #d97706}.accent-teal .article-number{color:#0f766e}.accent-indigo .article-number{color:#4f46e5}.accent-amber .article-number{color:#d97706}
.step-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:.8rem;margin-top:1.4rem}.step-card{display:flex;flex-direction:column;gap:.35rem;padding:1rem;border-radius:16px;background:#f8fafc;border:1px solid #e2e8f0}.step-card strong{color:#0f172a}.step-card span{font-size:.9rem;line-height:1.6;color:#64748b}blockquote{margin:1.4rem 0;padding:1.1rem 1.3rem;border-left:4px solid #0f766e;background:#f0fdfa;color:#134e4a;font-weight:700;line-height:1.7}.comparison-table{margin-top:1.4rem;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden}.table-row{display:grid;grid-template-columns:1fr 1.5fr 1fr;gap:1rem;padding:.85rem 1rem;border-top:1px solid #e2e8f0;font-size:.9rem;color:#475569}.table-row:first-child{border-top:0}.table-head{background:#f8fafc;font-weight:800;color:#0f172a}.timeline{display:grid;gap:.7rem;margin-top:1.4rem}.timeline div{display:grid;grid-template-columns:120px 1fr;gap:1rem;padding:1rem;border-radius:14px;background:#fffbeb;border:1px solid #fde68a}.timeline strong{color:#92400e}.timeline span{color:#57534e;line-height:1.6}.sources-panel{margin-top:1.5rem;padding:2rem;border-radius:24px;background:#f8fafc;border:1px solid #e2e8f0}.source-links{display:flex;gap:.7rem;flex-wrap:wrap;margin:1.4rem 0}.source-links a{padding:.7rem 1rem;border-radius:999px;background:#fff;border:1px solid #cbd5e1;color:#0f766e;font-weight:800;text-decoration:none}.source-links a:hover{background:#ecfdf5;border-color:#5eead4}.source-note{padding-top:1rem;border-top:1px solid #e2e8f0;font-size:.9rem!important}
@media(max-width:760px){.trust-panel{grid-template-columns:1fr}.guide-article{grid-template-columns:1fr;gap:.5rem}.step-grid{grid-template-columns:1fr}.table-row{grid-template-columns:1fr;gap:.25rem}.table-head{display:none}.timeline div{grid-template-columns:1fr;gap:.25rem}.editorial-meta{display:grid}}
</style>
