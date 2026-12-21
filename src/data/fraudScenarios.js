/**
 * Data Lab Skenario Fraud.
 *
 * Tiga tabletop exercise untuk analis fraud detection. Semua angka
 * adalah simulasi edukatif, bukan data bank mana pun. Skor pilihan:
 * prevented dalam juta rupiah, friction poin friksi nasabah,
 * minutes menit yang terbuang sebelum keputusan berdampak.
 */

export const fraudScenarios = [
  {
    id: 'mule-dini-hari',
    title: 'Lonjakan Dini Hari ke Rekening Penampung',
    icon: 'fa-moon',
    accent: '#dc2626',
    summary: 'Jam 02.13, 40 rekening berbeda mengirim transfer ke satu rekening penampung yang baru dibuka tiga hari lalu. Kamu analis yang sedang piket.',
    role: 'Analis piket malam, tim fraud detection',
    totalAtRisk: 850,
    topics: [
      { id: 'PF.03', label: 'Mule Account' },
      { id: 'OP.01', label: 'Respons dan Eskalasi' },
      { id: 'RM.02', label: 'Alert Tuning dan False Positive' },
    ],
    startNode: 'm1',
    nodes: {
      m1: {
        id: 'm1', time: '02.13', title: 'Alert pertama masuk',
        situation: 'Rule velocity menyala: 40 rekening pengirim berbeda, masing-masing Rp8-25 juta, semua menuju satu rekening penampung berusia tiga hari. Total yang sudah masuk Rp612 juta dalam 22 menit. Rekening penampung belum menarik dana keluar.',
        signals: ['40 pengirim, 1 penerima, 22 menit', 'Rekening penerima baru dibuka 3 hari lalu', 'Nominal seragam di bawah ambang pelaporan internal', 'Jam transaksi jauh di luar pola normal pengirim'],
        choices: [
          { id: 'bekukan-penampung', label: 'Bekukan rekening penampung sekarang', detail: 'Dana yang sudah masuk terkunci, transfer berikutnya tertolak.', consequence: 'Pembekuan berhasil dalam 4 menit. Rp612 juta terkunci di penampung, 6 transfer berikutnya tertolak otomatis. Pelaku menyadari dan berhenti mengirim.', lesson: 'Membekukan jalur keluar adalah langkah pertama yang benar: dana yang belum bergerak masih bisa diselamatkan, dana yang sudah diteruskan hampir tidak pernah kembali utuh.', score: { prevented: 612, friction: 2, minutes: 4 }, next: 'm2-beku' },
          { id: 'pantau-dulu', label: 'Pantau dulu 30 menit untuk kumpulkan bukti', detail: 'Biarkan aliran berjalan agar pola dan jaringan terlihat utuh.', consequence: 'Dalam 30 menit berikutnya masuk lagi Rp238 juta, lalu penampung meneruskan Rp700 juta ke tiga rekening lapis kedua dan menarik sisanya lewat ATM. Bukti memang lengkap, dana sebagian besar sudah pergi.', lesson: 'Bukti yang sempurna tidak membayar kerugian nasabah. Pada pola mule, menit pertama menentukan dana kembali atau hilang; pemantauan hanya masuk akal bila jalur keluar sudah dikunci lebih dulu.', score: { prevented: 40, friction: 0, minutes: 30 }, next: 'm2-lolos' },
          { id: 'blokir-pengirim', label: 'Blokir 40 rekening pengirim', detail: 'Hentikan sumbernya satu per satu dari sisi nasabah.', consequence: 'Proses blokir massal butuh persetujuan dan memakan 25 menit. Sebagian pengirim ternyata nasabah korban social engineering yang panik menelepon call center, sebagian lagi rekening yang sudah lama dorman. Selama proses, penampung meneruskan Rp480 juta keluar.', lesson: 'Menyerang 40 sumber itu lambat dan berfriksi tinggi. Satu penampung adalah titik sempit jaringan ini; kunci titik sempitnya dulu, urusan sumber menyusul.', score: { prevented: 180, friction: 14, minutes: 25 }, next: 'm2-lolos' },
        ],
      },
      'm2-beku': {
        id: 'm2-beku', time: '02.21', title: 'Penampung terkunci, pengirim masih mencoba',
        situation: 'Transfer baru ke penampung tertolak, tetapi 12 rekening pengirim mulai mencoba tujuan lain dengan nominal lebih kecil. Kemungkinan pelaku sedang menguji jalur cadangan.',
        signals: ['12 pengirim mencoba penerima baru', 'Nominal turun ke Rp2-5 juta', 'Perangkat pengirim sebagian sama dengan sesi sebelumnya'],
        choices: [
          { id: 'tandai-jaringan', label: 'Tandai jaringan pengirim dan penerima cadangan', detail: 'Masukkan semua rekening terkait ke daftar pantau ketat dan tahan transfer keluar berikutnya untuk review.', consequence: 'Tiga rekening penampung cadangan terdeteksi sebelum menerima dana besar. Transfer uji Rp11 juta tertahan dan menjadi bukti pola.', lesson: 'Pelaku hampir selalu punya jalur cadangan. Setelah titik sempit pertama dikunci, tugas berikutnya adalah memetakan jaringan, bukan berhenti di kemenangan pertama.', score: { prevented: 90, friction: 3, minutes: 8 }, next: 'm3' },
          { id: 'cukup-satu', label: 'Cukup, insiden utama sudah tertangani', detail: 'Tutup alert dan kembali ke antrean normal.', consequence: 'Dua jam kemudian penampung cadangan menerima Rp140 juta dari pengirim yang sama sebelum rule lain menyala.', lesson: 'Insiden fraud jarang berhenti di satu rekening. Menutup alert terlalu dini adalah cara paling umum kehilangan babak kedua.', score: { prevented: 0, friction: 0, minutes: 120 }, next: 'm3' },
          { id: 'blokir-semua-pengirim', label: 'Blokir permanen semua rekening pengirim', detail: 'Tanpa memilah korban dan pelaku.', consequence: 'Aliran berhenti total, tetapi 9 di antaranya nasabah korban yang rekeningnya dipakai tanpa sepengetahuan mereka. Komplain dan eskalasi ke manajemen menghabiskan pagi tim.', lesson: 'Tegas itu perlu, membabi buta itu mahal. Pengirim dalam pola mule sering korban, bukan pelaku; perlakuan berbeda untuk keduanya.', score: { prevented: 70, friction: 16, minutes: 15 }, next: 'm3' },
        ],
      },
      'm2-lolos': {
        id: 'm2-lolos', time: '02.47', title: 'Dana sudah menyebar ke lapis kedua',
        situation: 'Rp480-700 juta sudah diteruskan ke tiga rekening lapis kedua di bank lain dan sebagian ditarik tunai. Sisa di penampung tinggal puluhan juta.',
        signals: ['Tiga penerima lapis kedua di bank berbeda', 'Penarikan tunai di dua ATM berbeda kota', 'Sisa saldo penampung di bawah Rp50 juta'],
        choices: [
          { id: 'beku-sisa-eskalasi', label: 'Bekukan sisa dan eskalasi antarbank sekarang', detail: 'Kirim permintaan pembekuan darurat ke bank penerima lapis kedua.', consequence: 'Satu bank merespons dalam 20 menit dan mengunci Rp160 juta yang belum bergerak. Dua bank lain baru merespons pagi hari, dana di sana sudah kosong.', lesson: 'Eskalasi antarbank adalah balapan melawan jam. Semakin awal dikirim, semakin besar peluang dana masih diam di rekening tujuan.', score: { prevented: 190, friction: 2, minutes: 20 }, next: 'm3' },
          { id: 'tunggu-pagi', label: 'Susun laporan lengkap, kirim pagi hari', detail: 'Dokumentasi rapi lebih penting daripada kecepatan.', consequence: 'Laporanmu memang paling rapi yang pernah diterima tim investigasi. Dananya sudah tidak ada di semua rekening tujuan.', lesson: 'Dokumentasi penting, tetapi urutannya setelah penyelamatan dana. Laporan bisa menyusul, dana yang bergerak tidak menunggu.', score: { prevented: 10, friction: 0, minutes: 300 }, next: 'm3' },
          { id: 'hubungi-pengirim', label: 'Hubungi 40 pengirim satu per satu malam ini', detail: 'Konfirmasi apakah mereka merasa bertransaksi.', consequence: 'Hanya 11 yang terhubung. Tujuh mengaku ditipu, empat tidak merasa bertransaksi sama sekali. Informasi berguna, tetapi dana lapis kedua tetap bergerak selama kamu menelepon.', lesson: 'Konfirmasi nasabah penting untuk klasifikasi korban, tetapi bukan langkah penyelamatan dana. Urutan kerja menentukan hasil.', score: { prevented: 30, friction: 6, minutes: 90 }, next: 'm3' },
        ],
      },
      m3: {
        id: 'm3', time: '03.30', title: 'Pola pengirim mulai terbaca',
        situation: 'Analisis cepat menunjukkan pengirim terbagi dua: nasabah yang baru menginstal aplikasi dari tautan mencurigakan, dan rekening dorman yang tiba-tiba aktif. Atasan piket bertanya apakah rule velocity perlu diperketat malam ini juga.',
        signals: ['Sebagian pengirim baru login dari perangkat asing', 'Rekening dorman aktif setelah 8-14 bulan', 'Tidak ada pengirim yang menelepon sebelum transfer'],
        choices: [
          { id: 'rule-sementara', label: 'Pasang rule sementara yang sempit', detail: 'Tahan transfer dini hari ke penerima baru di atas nominal tertentu, khusus 48 jam.', consequence: 'Rule sempit menangkap 5 percobaan berikutnya tanpa mengganggu nasabah normal. Dua transaksi sah tertahan dan dilepas setelah verifikasi singkat.', lesson: 'Rule darurat yang sempit dan berbatas waktu adalah cara memperketat tanpa mengorbankan seluruh nasabah. Lebar dan permanen adalah resep false positive.', score: { prevented: 60, friction: 4, minutes: 12 }, next: 'm4' },
          { id: 'perketat-semua', label: 'Perketat semua transfer malam di atas Rp1 juta', detail: 'Keamanan dulu, friksi urusan belakangan.', consequence: 'Antrean review meledak 40 kali lipat. Analis kewalahan, alert fraud sungguhan tenggelam di antara ribuan transaksi sah, dan komplain nasabah membanjiri call center sejak subuh.', lesson: 'Ini wajah false positive yang menguras tim: alarm yang terlalu cerewet membuat analis berhenti mendengarkan, termasuk pada alarm yang benar.', score: { prevented: 45, friction: 25, minutes: 10 }, next: 'm4' },
          { id: 'tanpa-rule', label: 'Tidak usah rule baru, insiden sudah lewat', detail: 'Hindari risiko mengganggu nasabah.', consequence: 'Malam berikutnya pola yang sama muncul dengan penampung berbeda dan lolos 18 menit sebelum ada yang sadar.', lesson: 'Pelaku belajar dari kegagalan lebih cepat daripada organisasi yang tidak mengubah apa pun. Setiap insiden harus meninggalkan satu perbaikan konkret.', score: { prevented: 0, friction: 0, minutes: 0 }, next: 'm4' },
        ],
      },
      m4: {
        id: 'm4', time: '06.45', title: 'Nasabah korban mulai menelepon',
        situation: 'Call center menerima gelombang laporan: nasabah mengaku diarahkan menginstal aplikasi dan memberi kode OTP. Beberapa marah karena rekeningnya ikut tertahan. Manajemen meminta sikap resmi pagi ini.',
        signals: ['Laporan korban naik sejak jam 06.00', 'Modus seragam: aplikasi palsu dan OTP', 'Sebagian korban rekeningnya masih tertahan'],
        choices: [
          { id: 'jalur-korban', label: 'Buka jalur khusus korban', detail: 'Verifikasi cepat, lepas tahan bagi korban terkonfirmasi, satu pintu informasi status dana.', consequence: 'Korban terkonfirmasi terlepas dalam hitungan jam, bukan hari. Informasi yang konsisten meredam eskalasi ke media sosial, dan data korban memperkaya pemetaan jaringan.', lesson: 'Kecepatan memperlakukan korban adalah bagian dari deteksi juga: korban yang ditangani baik memberi informasi, korban yang dibiarkan memberi tekanan publik.', score: { prevented: 20, friction: 2, minutes: 30 }, next: 'm5' },
          { id: 'sikap-umum', label: 'Keluarkan pernyataan umum yang aman', detail: 'Bank tidak pernah meminta OTP, nasabah diminta waspada.', consequence: 'Pernyataan benar secara isi, tetapi korban yang dananya tertahan merasa dilempar. Tangkapan layar komplain menyebar lebih cepat daripada pernyataan resminya.', lesson: 'Edukasi umum tidak menggantikan penanganan kasus per kasus. Nasabah menilai bank dari yang terjadi pada rekeningnya, bukan dari siaran pers.', score: { prevented: 0, friction: 10, minutes: 20 }, next: 'm5' },
          { id: 'diam-dulu', label: 'Diam dulu sampai investigasi selesai', detail: 'Hindari pernyataan yang bisa disalahartikan.', consequence: 'Kekosongan informasi diisi spekulasi. Tim harus bekerja dua kali: menangani insiden dan memadamkan rumor.', lesson: 'Dalam insiden fraud, diam bukan netral. Informasi yang terlambat selalu kalah dari cerita yang lebih dulu beredar.', score: { prevented: 0, friction: 14, minutes: 60 }, next: 'm5' },
        ],
      },
      m5: {
        id: 'm5', time: '10.20', title: 'Review pasca-insiden',
        situation: 'Dana yang terkunci mulai diproses pengembaliannya. Pimpinan meminta satu rekomendasi perbaikan permanen dari insiden semalam.',
        signals: ['Penampung berusia 3 hari menerima 40 pengirim', 'Tidak ada rule khusus penerima baru dini hari', 'Eskalasi antarbank masih manual lewat email'],
        choices: [
          { id: 'rule-penerima-baru', label: 'Rule permanen penerima baru berisiko tinggi', detail: 'Penerima berusia di bawah 7 hari dengan banyak pengirim berbeda otomatis ditahan untuk review.', consequence: 'Rule ini menutup celah persis seperti insiden semalam dengan friksi kecil, karena pola penerima baru plus banyak pengirim hampir tidak pernah sah.', lesson: 'Perbaikan terbaik lahir dari sidik jari insidennya sendiri: sempit, spesifik, dan murah friksinya.', score: { prevented: 30, friction: 2, minutes: 15 }, next: 'm6' },
          { id: 'tambah-analis', label: 'Minta tambah analis piket malam', detail: 'Masalahnya kekurangan orang.', consequence: 'Usulan masuk antrean anggaran. Sementara itu celah rule yang sama tetap terbuka dan menunggu pelaku berikutnya.', lesson: 'Orang tambahan tanpa perbaikan sistem hanya membuat antrean yang sama dikerjakan lebih ramai.', score: { prevented: 0, friction: 0, minutes: 15 }, next: 'm6' },
          { id: 'turunkan-ambang', label: 'Turunkan semua ambang alert separuhnya', detail: 'Lebih sensitif berarti lebih aman.', consequence: 'Volume alert naik tiga kali lipat dalam seminggu. Detection rate tidak naik berarti, analis mulai menutup alert tanpa membaca.', lesson: 'Sensitivitas tanpa presisi adalah cara mengubah sistem deteksi menjadi kebisingan. Metrik harus dibaca berpasangan.', score: { prevented: 5, friction: 18, minutes: 15 }, next: 'm6' },
        ],
      },
      m6: {
        id: 'm6', time: '16.00', title: 'Keputusan terakhir hari ini',
        situation: 'Sebagian dana korban belum kembali karena sudah terlanjur keluar sebelum pembekuan. Komite bertanya apakah bank menalangi dulu sambil menunggu proses pengembalian antarbank.',
        signals: ['Dana terkunci sedang diproses kembali', 'Sebagian dana hilang di lapis kedua', 'Korban terkonfirmasi datanya lengkap'],
        choices: [
          { id: 'talangi-terverifikasi', label: 'Talangi korban terverifikasi', detail: 'Bank menanggung dulu, proses antarbank berjalan di belakang.', consequence: 'Kepercayaan nasabah pulih cepat dan kasus selesai tanpa drama berkepanjangan. Biaya talangan jauh lebih kecil daripada biaya reputasi yang dihindari.', lesson: 'Pada fraud massal, kecepatan memulihkan nasabah sering lebih murah daripada memenangkan perdebatan soal siapa yang salah.', score: { prevented: 25, friction: 1, minutes: 20 }, next: 'm-end' },
          { id: 'tunggu-proses', label: 'Tunggu seluruh proses selesai', detail: 'Tidak ada pembayaran sebelum kepastian penuh.', consequence: 'Proses berjalan berbulan-bulan. Setiap bulan ada gelombang komplain baru dan liputan media yang mengungkit insiden yang sama.', lesson: 'Kepastian administratif yang dibeli dengan ketidakpastian nasabah adalah pertukaran yang buruk.', score: { prevented: 0, friction: 12, minutes: 20 }, next: 'm-end' },
          { id: 'talangi-semua', label: 'Talangi semua pengirim tanpa verifikasi', detail: 'Selesaikan semuanya hari ini juga.', consequence: 'Beberapa rekening yang ternyata milik jaringan pelaku ikut menerima talangan. Audit menemukan ini tiga bulan kemudian.', lesson: 'Kebaikan tanpa verifikasi adalah celah baru. Cepat dan terverifikasi bisa berjalan bersamaan.', score: { prevented: 10, friction: 4, minutes: 20 }, next: 'm-end' },
        ],
      },
      'm-end': { id: 'm-end', type: 'end', title: 'Insiden mule dini hari selesai', summary: 'Jaringan penampung adalah titik sempitnya: kunci jalur keluar lebih dulu, petakan cadangannya, lalu rawat korbannya. Bukti dan laporan penting, tetapi urutannya selalu setelah dana berhenti bergerak.' },
    },
  },
  {
    id: 'ato-phishing',
    title: 'Gelombang Account Takeover setelah Phishing',
    icon: 'fa-key',
    accent: '#d97706',
    summary: 'Situs palsu menyerupai internet banking menyebar lewat pesan singkat. Sejak jam 09.00, login dari perangkat asing melonjak dan limit transfer mulai dinaikkan diam-diam.',
    role: 'Analis fraud detection, jam kerja pagi',
    totalAtRisk: 1200,
    topics: [
      { id: 'PF.02', label: 'Account Takeover' },
      { id: 'PF.01', label: 'Social Engineering dan Phishing' },
      { id: 'FDS.03', label: 'Model ML' },
    ],
    startNode: 'a1',
    nodes: {
      a1: {
        id: 'a1', time: '09.07', title: 'Login asing melonjak',
        situation: 'Model menandai 63 akun login dari perangkat dan kota yang tidak pernah dipakai pemiliknya, dalam 40 menit. Belum ada transfer besar, tetapi 18 akun baru saja menaikkan limit transfer harian.',
        signals: ['63 login perangkat asing dalam 40 menit', '18 akun menaikkan limit transfer', 'Kota login tidak cocok dengan riwayat nasabah', 'Sesi sangat singkat, langsung ke menu limit'],
        choices: [
          { id: 'bekukan-sesi', label: 'Putus sesi asing dan kunci perubahan limit', detail: 'Akun tetap bisa dipakai pemilik sah, sesi mencurigakan ditendang keluar.', consequence: '58 sesi asing terputus sebelum sempat transfer. Pelaku mencoba login ulang dan gagal karena tantangan tambahan aktif. Lima akun terlanjur mengirim total Rp96 juta.', lesson: 'Kenaikan limit sebelum transfer adalah aba-aba account takeover. Memutus sesi dan mengunci perubahan sensitif menghentikan serangan sebelum uang bergerak.', score: { prevented: 720, friction: 6, minutes: 10 }, next: 'a2-aman' },
          { id: 'tunggu-transfer', label: 'Tunggu sampai ada transfer mencurigakan', detail: 'Login asing saja belum tentu fraud.', consequence: 'Dalam 25 menit, 31 akun mengirim total Rp640 juta ke rekening penampung. Alert transfer memang menyala, tetapi dana sudah bergerak lebih dulu.', lesson: 'Menunggu bukti transfer berarti membiarkan pelaku menyelesaikan persiapannya. Sinyal persiapan yang kuat layak ditindak sebelum kerugian terjadi.', score: { prevented: 120, friction: 0, minutes: 25 }, next: 'a2-bocor' },
          { id: 'kunci-63-akun', label: 'Kunci total 63 akun tersebut', detail: 'Tidak ada yang bisa masuk, termasuk pemilik sah.', consequence: 'Serangan berhenti, tetapi pemilik sah yang sedang butuh transaksi ikut terkunci berjam-jam. Call center menerima ratusan panggilan dan antrean verifikasi ulang mengular.', lesson: 'Kunci total memang efektif, tetapi friksinya dibayar nasabah sah. Memutus sesi asing dan menantang login berikutnya memberi perlindungan serupa dengan biaya jauh lebih kecil.', score: { prevented: 700, friction: 22, minutes: 12 }, next: 'a2-aman' },
        ],
      },
      'a2-aman': {
        id: 'a2-aman', time: '09.35', title: 'Sesi asing terputus, sumbernya belum ketemu',
        situation: 'Serangan mereda, tetapi belum jelas dari mana kredensial bocor. Tim threat intel menemukan domain mirip nama bank yang aktif sejak semalam dan menyebar lewat pesan singkat.',
        signals: ['Domain palsu aktif sejak semalam', 'Penyebaran lewat pesan singkat massal', 'Halaman palsu meniru layar login dan OTP'],
        choices: [
          { id: 'takedown-blokir', label: 'Ajukan takedown domain dan blokir di kanal bank', detail: 'Peringatan di aplikasi, blokir tautan, laporan ke registrar dan penyedia hosting.', consequence: 'Domain turun dalam 3 jam. Peringatan di aplikasi membuat gelombang klik kedua jauh lebih kecil, dan kredensial baru yang bocor berhenti bertambah.', lesson: 'Memadamkan sumber phishing menghentikan pasokan korban baru. Menangani akun satu per satu tanpa menutup sumbernya adalah mengepel lantai dengan keran terbuka.', score: { prevented: 210, friction: 2, minutes: 35 }, next: 'a3' },
          { id: 'fokus-akun', label: 'Fokus saja ke akun yang sudah terdampak', detail: 'Domain palsu urusan tim lain.', consequence: 'Sore harinya gelombang kedua masuk: 44 akun baru login asing dari korban yang baru mengklik tautan yang sama.', lesson: 'Silo adalah teman pelaku. Insiden phishing tidak selesai di daftar akun, tetapi di sumber penyebarannya.', score: { prevented: 0, friction: 0, minutes: 240 }, next: 'a3' },
          { id: 'umumkan-panik', label: 'Umumkan ke semua nasabah untuk ganti kata sandi sekarang', detail: 'Blast ke seluruh basis nasabah tanpa memilah.', consequence: 'Jutaan nasabah mengganti kata sandi bersamaan, sistem autentikasi melambat, dan yang benar-benar terdampak justru tenggelam di keramaian.', lesson: 'Respons massal tanpa memilah menciptakan insiden kedua. Sasaran yang tepat lebih melindungi daripada volume yang besar.', score: { prevented: 90, friction: 24, minutes: 30 }, next: 'a3' },
        ],
      },
      'a2-bocor': {
        id: 'a2-bocor', time: '09.42', title: 'Dana sudah keluar ke penampung',
        situation: 'Rp640 juta sudah berpindah ke belasan rekening penampung. Sebagian masih diam, sebagian mulai diteruskan. Nasabah korban belum menyadari apa pun.',
        signals: ['Belasan penampung menerima dana', 'Sebagian dana mulai diteruskan', 'Korban belum ada yang melapor'],
        choices: [
          { id: 'beku-penampung-ato', label: 'Bekukan penampung dan putus sesi asing sekaligus', detail: 'Dua jalur sekaligus: kunci dana, tendang pelaku.', consequence: 'Rp310 juta terkunci di penampung sebelum diteruskan. Sesi asing terputus dan serangan berhenti di gelombang pertama.', lesson: 'Saat dana dan akses sama-sama bergerak, keduanya harus dihentikan bersamaan. Memilih salah satu memberi pelaku waktu di jalur lainnya.', score: { prevented: 330, friction: 5, minutes: 15 }, next: 'a3' },
          { id: 'telepon-korban', label: 'Telepon korban dulu untuk konfirmasi', detail: 'Pastikan ini benar fraud sebelum membekukan apa pun.', consequence: 'Konfirmasi memang meyakinkan, tetapi selama 50 menit menelepon, penampung mengosongkan hampir semua saldo.', lesson: 'Konfirmasi tidak boleh menjadi gerbang penyelamatan dana. Bekukan dulu berdasarkan sinyal kuat, konfirmasi menyusul untuk klasifikasi.', score: { prevented: 60, friction: 4, minutes: 50 }, next: 'a3' },
          { id: 'naikkan-skor-model', label: 'Naikkan sensitivitas model untuk semua login', detail: 'Tangkap lebih banyak sesi asing mulai sekarang.', consequence: 'Tantangan login membanjiri nasabah sah di jam sibuk. Antrean review penuh transaksi normal, dan pelaku yang sudah di dalam tetap leluasa.', lesson: 'Mengubah model di tengah insiden tanpa sasaran jelas hanya menambah kebisingan. Tindakan bedah mengalahkan tindakan membabi buta.', score: { prevented: 80, friction: 20, minutes: 20 }, next: 'a3' },
        ],
      },
      a3: {
        id: 'a3', time: '11.15', title: 'Kredensial korban harus diganti',
        situation: 'Akun terdampak teridentifikasi. Kata sandi dan sebagian OTP mereka sudah di tangan pelaku. Cara memaksa penggantian kredensial akan menentukan gelombang berikutnya.',
        signals: ['Kata sandi korban diketahui pelaku', 'Sebagian korban memberi OTP ke situs palsu', 'Perangkat sah korban masih terdaftar'],
        choices: [
          { id: 'reset-terarah', label: 'Reset terarah lewat perangkat sah', detail: 'Hanya akun terdampak, verifikasi lewat perangkat terdaftar dan kanal resmi.', consequence: 'Korban memulihkan akunnya dalam hitungan menit tanpa antrean. Pelaku kehilangan akses permanen ke akun yang sudah dibersihkan.', lesson: 'Pemulihan yang terarah dan mudah membuat korban benar-benar menyelesaikannya. Pemulihan yang menyiksa membuat korban menunda, dan akun tetap terbuka.', score: { prevented: 120, friction: 4, minutes: 25 }, next: 'a4' },
          { id: 'reset-semua', label: 'Paksa semua nasabah reset kata sandi', detail: 'Lebih aman bila semua diganti.', consequence: 'Sistem reset kewalahan, nasabah sah marah, dan korban sungguhan tidak mendapat prioritas apa pun di tengah keramaian.', lesson: 'Keamanan yang menyamaratakan semua orang biasanya gagal melindungi yang paling berisiko.', score: { prevented: 70, friction: 26, minutes: 25 }, next: 'a4' },
          { id: 'biarkan', label: 'Biarkan, sesi asing sudah terputus', detail: 'Kata sandi lama tidak masalah selama sesi bersih.', consequence: 'Malam harinya pelaku login lagi dengan kredensial yang sama dari alamat berbeda. Babak kedua dimulai dari nol lagi.', lesson: 'Memutus sesi tanpa mengganti kredensial hanya mengusir tamu yang masih memegang kunci rumah.', score: { prevented: 0, friction: 0, minutes: 0 }, next: 'a4' },
        ],
      },
      a4: {
        id: 'a4', time: '13.40', title: 'Pola perangkat pelaku terbaca',
        situation: 'Analisis menunjukkan sesi asing berbagi sidik perangkat dan pola jaringan yang sama. Kamu bisa memasang penanda untuk menangkap percobaan berikutnya sejak login.',
        signals: ['Sidik perangkat sesi asing seragam', 'Pola jaringan dan jam aktivitas mirip', 'Akun baru terus dicoba dengan kredensial lama'],
        choices: [
          { id: 'tandai-sidik', label: 'Tandai sidik perangkat dan pola jaringan pelaku', detail: 'Login berikutnya dari pola ini langsung ditantang dan ditahan.', consequence: 'Percobaan malam harinya tertangkap di pintu masuk. Tidak ada akun baru yang berhasil diambil alih.', lesson: 'Setiap serangan meninggalkan sidik jari. Mengubah sidik jari itu menjadi penanda adalah feedback loop yang bekerja.', score: { prevented: 90, friction: 2, minutes: 20 }, next: 'a5' },
          { id: 'blokir-wilayah', label: 'Blokir login dari kota-kota asal serangan', detail: 'Geografi sebagai pagar.', consequence: 'Nasabah sah yang sedang bepergian ikut tertolak, pelaku pindah alamat dalam hitungan jam.', lesson: 'Geografi adalah sinyal lemah yang mudah dipalsukan dan mahal friksinya. Sidik perangkat dan perilaku jauh lebih tajam.', score: { prevented: 30, friction: 18, minutes: 15 }, next: 'a5' },
          { id: 'catat-saja', label: 'Catat untuk laporan bulanan', detail: 'Temuan ini bahan evaluasi nanti.', consequence: 'Laporan bulananmu lengkap. Percobaan berikutnya berhasil karena tidak ada penanda yang dipasang.', lesson: 'Temuan yang tidak diubah menjadi kontrol hanyalah catatan sejarah.', score: { prevented: 0, friction: 0, minutes: 10 }, next: 'a5' },
        ],
      },
      a5: {
        id: 'a5', time: '16.20', title: 'Komunikasi ke nasabah',
        situation: 'Media mulai bertanya soal pesan singkat palsu yang mengatasnamakan bank. Tim komunikasi meminta masukan: seberapa terbuka bank harus bersikap?',
        signals: ['Pertanyaan media masuk', 'Tangkapan layar pesan palsu beredar', 'Korban sebagian sudah dipulihkan'],
        choices: [
          { id: 'terbuka-spesifik', label: 'Terbuka dan spesifik', detail: 'Jelaskan modus, ciri tautan palsu, dan apa yang harus dilakukan korban, tanpa menyebut detail deteksi.', consequence: 'Nasabah bisa mengenali modus berikutnya, korban tahu harus ke mana, dan pelaku tidak mendapat peta cara bank mendeteksi.', lesson: 'Keterbukaan soal modus melindungi nasabah, kerahasiaan soal deteksi melindungi sistem. Keduanya bisa berjalan bersamaan.', score: { prevented: 40, friction: 1, minutes: 20 }, next: 'a6' },
          { id: 'sangkal', label: 'Sangkal ada insiden', detail: 'Jaga citra, anggap ini ulah pihak luar semata.', consequence: 'Korban yang dananya hilang membantah di ruang publik dengan bukti. Kepercayaan runtuh lebih dalam daripada insidennya sendiri.', lesson: 'Penyangkalan yang terbantah bukti adalah kerugian reputasi berlipat. Kejujuran yang terukur selalu lebih murah.', score: { prevented: 0, friction: 15, minutes: 20 }, next: 'a6' },
          { id: 'detail-deteksi', label: 'Jelaskan detail cara bank mendeteksi serangan ini', detail: 'Tunjukkan kecanggihan sistem ke publik.', consequence: 'Publik terkesan seminggu. Pelaku menyesuaikan pola perangkat dan jam aktivitasnya berdasarkan penjelasanmu.', lesson: 'Detail deteksi adalah informasi operasional. Membagikannya demi citra berarti melatih lawan secara gratis.', score: { prevented: 0, friction: 3, minutes: 20 }, next: 'a6' },
        ],
      },
      a6: {
        id: 'a6', time: '19.00', title: 'Perbaikan permanen yang diusulkan',
        situation: 'Hari berakhir. Pimpinan meminta satu investasi perbaikan dari insiden phishing dan account takeover ini.',
        signals: ['Kenaikan limit mendahului transfer fraud', 'Perangkat asing adalah sinyal terkuat', 'OTP masih bisa diteruskan ke situs palsu'],
        choices: [
          { id: 'tahan-limit', label: 'Tahan kenaikan limit dari perangkat baru', detail: 'Perubahan limit dan penerima baru dari perangkat asing wajib masa tunggu dan verifikasi.', consequence: 'Jalur persiapan pelaku tertutup permanen dengan friksi hanya pada momen berisiko tinggi, bukan pada transaksi harian.', lesson: 'Kontrol terbaik ditaruh di titik persiapan serangan, bukan di semua transaksi. Di sanalah friksi paling murah dan dampak paling besar.', score: { prevented: 50, friction: 3, minutes: 15 }, next: 'a-end' },
          { id: 'otp-lebih-panjang', label: 'Perpanjang kode OTP jadi 8 digit', detail: 'Lebih panjang berarti lebih aman.', consequence: 'Korban tetap mengetikkan kode yang lebih panjang ke situs palsu dengan sukarela. Tidak ada yang berubah.', lesson: 'OTP yang diteruskan korban tidak peduli berapa digit panjangnya. Masalahnya bukan kekuatan kode, tetapi ke mana kode itu diberikan.', score: { prevented: 0, friction: 6, minutes: 15 }, next: 'a-end' },
          { id: 'edukasi-saja', label: 'Perbanyak edukasi nasabah saja', detail: 'Nasabah yang waspada adalah pertahanan terbaik.', consequence: 'Edukasi memang membantu sebagian nasabah, tetapi gelombang berikutnya tetap menemukan korban baru seperti biasa.', lesson: 'Edukasi adalah lapisan, bukan fondasi. Sistem harus tetap melindungi nasabah yang sedang lengah.', score: { prevented: 15, friction: 0, minutes: 15 }, next: 'a-end' },
        ],
      },
      'a-end': { id: 'a-end', type: 'end', title: 'Gelombang account takeover selesai', summary: 'Account takeover dimenangkan atau dikalahkan pada fase persiapan: login asing dan kenaikan limit adalah aba-aba sebelum uang bergerak. Putus sesi, kunci perubahan sensitif, padamkan sumber phishing, lalu ganti kredensial korban secara terarah.' },
    },
  },
  {
    id: 'qris-gadungan',
    title: 'QRIS Merchant Gadungan di Jam Ramai',
    icon: 'fa-qrcode',
    accent: '#0f766e',
    summary: 'Sabtu jam 12.30, pusat kuliner sedang penuh. Seorang merchant baru menerima ratusan pembayaran QRIS, tetapi uangnya tidak pernah sampai ke penjual yang namanya tertera.',
    role: 'Analis fraud detection, piket akhir pekan',
    totalAtRisk: 420,
    topics: [
      { id: 'PF.05', label: 'QRIS Fraud' },
      { id: 'OP.02', label: 'Metrik yang Sehat' },
      { id: 'RM.01', label: 'Rule vs Model' },
    ],
    startNode: 'q1',
    nodes: {
      q1: {
        id: 'q1', time: '12.34', title: 'Merchant baru, volume tidak wajar',
        situation: 'Merchant QRIS yang terdaftar kemarin menerima 340 pembayaran dalam 50 menit, total Rp186 juta. Nama tampilannya mirip warung terkenal di pusat kuliner yang sama. Belum ada komplain masuk.',
        signals: ['Merchant terdaftar kemarin, langsung ramai', '340 pembayaran dalam 50 menit', 'Nama tampilan mirip merchant terkenal', 'Nominal rata-rata wajar untuk kuliner'],
        choices: [
          { id: 'tahan-settlement', label: 'Tahan settlement merchant dan verifikasi', detail: 'Pembayaran tetap diterima, dana tidak diteruskan sampai merchant terverifikasi.', consequence: 'Dana Rp186 juta tertahan aman. Verifikasi menemukan dokumen merchant tidak cocok dengan lokasi usaha, dan penjual asli mengaku tidak pernah mendaftar QRIS baru.', lesson: 'Menahan settlement adalah rem yang tidak terasa oleh pembeli. Pada fraud merchant, titik kendalinya adalah pencairan, bukan transaksinya.', score: { prevented: 186, friction: 2, minutes: 8 }, next: 'q2-tertahan' },
          { id: 'blokir-merchant', label: 'Blokir merchant saat itu juga', detail: 'Kode QR langsung mati di tengah jam ramai.', consequence: 'Pembayaran berhenti, tetapi ratusan pembeli yang sedang antre kebingungan dan penjual asli ikut kena getah kemarahan karena namanya mirip. Dana yang sudah terlanjur cair sebagian tidak kembali.', lesson: 'Blokir total di jam ramai menciptakan kekacauan yang dibayar pihak yang tidak bersalah. Menahan pencairan memberi perlindungan yang sama tanpa drama di kasir.', score: { prevented: 120, friction: 16, minutes: 6 }, next: 'q2-tertahan' },
          { id: 'tunggu-komplain', label: 'Tunggu komplain, volume ramai bisa saja sah', detail: 'Akhir pekan memang jam sibuk kuliner.', consequence: 'Settlement cair otomatis jam 14.00. Komplain pertama masuk jam 15.20 dari penjual asli yang baru sadar namanya dipakai. Dana sudah ditarik habis.', lesson: 'Merchant baru dengan volume meledak dan nama mirip adalah gabungan sinyal yang tidak menunggu komplain. Komplain selalu datang setelah uang pergi.', score: { prevented: 0, friction: 0, minutes: 110 }, next: 'q2-cair' },
        ],
      },
      'q2-tertahan': {
        id: 'q2-tertahan', time: '13.05', title: 'Merchant terbukti gadungan',
        situation: 'Dokumen pendaftaran memakai identitas orang lain, alamat usaha fiktif, dan rekening penampung settlement baru dibuka minggu ini. Kode QR fisik tertempel menimpa kode penjual asli di beberapa meja.',
        signals: ['Identitas pendaftaran milik orang lain', 'Alamat usaha tidak ada', 'Stiker QR menimpa kode penjual asli'],
        choices: [
          { id: 'cabut-lacak', label: 'Cabut merchant, lacak stiker dan rekening penampung', detail: 'Nonaktifkan kode, bekukan penampung, minta pengelola lokasi mencabut stiker.', consequence: 'Stiker gadungan tercabut sore itu juga. Rekening penampung dibekukan sebelum menerima settlement berikutnya, dan pola pendaftaran serupa ditemukan di dua lokasi lain.', lesson: 'QRIS fraud fisik hidup dari stiker dan penampung. Mencabut keduanya menghentikan serangan di dunia nyata dan di sistem sekaligus.', score: { prevented: 110, friction: 3, minutes: 25 }, next: 'q3' },
          { id: 'cabut-saja', label: 'Cabut merchant ini saja, selesai', detail: 'Satu merchant bermasalah sudah ditangani.', consequence: 'Seminggu kemudian merchant gadungan yang sama muncul di pusat kuliner lain dengan nama mirip yang berbeda.', lesson: 'Pelaku yang hanya kehilangan satu kode akan mencetak kode berikutnya. Pola pendaftarannya yang harus diburu, bukan hanya merchant-nya.', score: { prevented: 20, friction: 1, minutes: 15 }, next: 'q3' },
          { id: 'umumkan-nama', label: 'Umumkan nama merchant gadungan ke publik', detail: 'Peringatkan semua pembeli lewat media sosial bank.', consequence: 'Nama yang diumumkan mirip nama penjual asli, sehingga penjual asli ikut diboikot pembeli. Klarifikasi memakan waktu lebih lama daripada insidennya.', lesson: 'Komunikasi publik pada kasus nama mirip harus sangat hati-hati membedakan pelaku dan korban, atau bank menciptakan korban kedua.', score: { prevented: 30, friction: 14, minutes: 20 }, next: 'q3' },
        ],
      },
      'q2-cair': {
        id: 'q2-cair', time: '15.26', title: 'Dana sudah cair dan ditarik',
        situation: 'Settlement Rp186 juta sudah masuk rekening penampung dan ditarik tunai di tiga ATM. Penjual asli melapor, pembeli mulai bertanya ke mana uang mereka pergi.',
        signals: ['Settlement cair penuh', 'Penarikan tunai di tiga ATM', 'Komplain penjual dan pembeli masuk'],
        choices: [
          { id: 'beku-lacak-cair', label: 'Bekukan sisa, cabut merchant, lacak jaringan pendaftaran', detail: 'Selamatkan yang tersisa dan cegah lokasi berikutnya.', consequence: 'Sisa Rp22 juta terkunci. Pelacakan menemukan dua merchant gadungan lain yang belum aktif dan langsung dinonaktifkan sebelum menerima pembayaran.', lesson: 'Setelah dana cair, nilai terbesar ada pada mencegah korban berikutnya. Jaringan pendaftaran pelaku adalah targetnya.', score: { prevented: 90, friction: 3, minutes: 30 }, next: 'q3' },
          { id: 'fokus-pembeli', label: 'Fokus menjawab komplain pembeli satu per satu', detail: 'Layanan nasabah adalah prioritas.', consequence: 'Komplain terjawab sopan, tetapi dua merchant gadungan lain aktif di lokasi berbeda pada malam harinya.', lesson: 'Menjawab komplain tanpa memburu jaringannya berarti insiden yang sama akan melahirkan komplain berikutnya.', score: { prevented: 0, friction: 8, minutes: 120 }, next: 'q3' },
          { id: 'salahkan-pembeli', label: 'Nyatakan pembeli kurang teliti memeriksa nama merchant', detail: 'Nama tujuan tampil sebelum pembayaran, seharusnya diperiksa.', consequence: 'Secara teknis benar, secara kepercayaan menghancurkan. Pembeli merasa ditinggalkan dan penjual asli merasa namanya dicuri dua kali.', lesson: 'Memeriksa nama memang kebiasaan baik, tetapi sistem yang membiarkan merchant gadungan terdaftar tidak bisa berlindung di balik ketelitian pembeli.', score: { prevented: 0, friction: 18, minutes: 15 }, next: 'q3' },
        ],
      },
      q3: {
        id: 'q3', time: '17.10', title: 'Celah pendaftaran merchant',
        situation: 'Pemeriksaan menemukan pendaftaran merchant baru bisa aktif penuh di hari yang sama tanpa verifikasi lokasi, dan nama tampilan bebas mirip merchant lain. Tim produk khawatir pengetatan akan memperlambat onboarding UMKM.',
        signals: ['Merchant baru aktif penuh hari yang sama', 'Nama tampilan bebas tanpa cek kemiripan', 'Tidak ada batas settlement awal'],
        choices: [
          { id: 'bertahap', label: 'Onboarding bertahap berbasis risiko', detail: 'Merchant baru dibatasi settlement harian dan wajib verifikasi sebelum naik kelas.', consequence: 'UMKM sah tetap bisa jualan sejak hari pertama dengan batas wajar, sementara merchant gadungan tidak bisa menguras ratusan juta sebelum terverifikasi.', lesson: 'Batas bertahap adalah jalan tengah yang sehat: pertumbuhan tidak dikorbankan, tetapi kerugian maksimum per merchant baru menjadi kecil.', score: { prevented: 60, friction: 4, minutes: 20 }, next: 'q4' },
          { id: 'verifikasi-penuh', label: 'Wajibkan verifikasi lokasi untuk semua merchant baru', detail: 'Tidak ada yang aktif sebelum dikunjungi petugas.', consequence: 'Onboarding UMKM melambat berminggu-minggu, antrean verifikasi menumpuk, dan merchant sah pindah ke penyedia lain.', lesson: 'Kontrol yang menyamaratakan risiko rendah dan tinggi akan kalah oleh kebutuhan bisnis, lalu dilonggarkan diam-diam.', score: { prevented: 55, friction: 20, minutes: 20 }, next: 'q4' },
          { id: 'tanpa-ubah', label: 'Tidak perlu diubah, ini kejadian langka', detail: 'Satu insiden tidak membenarkan perubahan proses.', consequence: 'Insiden yang sama terulang di kota lain sebulan kemudian, kali ini dengan liputan media.', lesson: 'Kejadian langka yang celahnya jelas adalah undangan terbuka. Pelaku menguji celah yang sama sampai ditutup.', score: { prevented: 0, friction: 0, minutes: 0 }, next: 'q4' },
        ],
      },
      q4: {
        id: 'q4', time: '19.30', title: 'Pembeli yang sudah membayar',
        situation: 'Ratusan pembeli membayar ke merchant gadungan. Sebagian dana tertahan atau tersisa, sebagian hilang. Keputusan soal pengembalian ke pembeli menunggu sikapmu.',
        signals: ['Ratusan pembeli terdampak', 'Sebagian dana berhasil diamankan', 'Pembeli tidak melakukan kesalahan apa pun'],
        choices: [
          { id: 'kembalikan', label: 'Kembalikan dana pembeli dari dana yang diamankan, talangi sisanya', detail: 'Pembeli utuh, bank mengejar pelaku di belakang layar.', consequence: 'Pembeli selesai tanpa drama, penjual asli terbantu reputasinya, dan kasus menjadi contoh penanganan yang benar.', lesson: 'Pembeli QRIS adalah pihak paling tidak bersalah dalam rantai ini. Memulihkan mereka lebih dulu adalah keputusan bisnis dan etika yang sejalan.', score: { prevented: 35, friction: 1, minutes: 20 }, next: 'q5' },
          { id: 'tunggu-pelaku', label: 'Pengembalian menunggu dana pelaku ditemukan', detail: 'Bank tidak menanggung kerugian pihak lain.', consequence: 'Pembeli menunggu berbulan-bulan untuk nominal yang bagi mereka berarti. Kepercayaan pada QRIS di lokasi itu menurun terlihat dari volume merchant sah.', lesson: 'Menahan pengembalian kecil demi prinsip besar sering mengorbankan kepercayaan yang jauh lebih mahal.', score: { prevented: 0, friction: 12, minutes: 20 }, next: 'q5' },
          { id: 'kembalikan-sebagian', label: 'Kembalikan hanya yang dananya berhasil diamankan', detail: 'Adil sesuai sisa dana yang ada.', consequence: 'Sebagian pembeli utuh, sebagian tidak, tanpa alasan yang bisa mereka terima. Perbandingan antar pembeli menjadi bahan keluhan baru.', lesson: 'Perlakuan berbeda untuk korban yang sama persis selalu terasa tidak adil, karena memang tidak ada dasar yang bisa dijelaskan.', score: { prevented: 10, friction: 8, minutes: 20 }, next: 'q5' },
        ],
      },
      q5: {
        id: 'q5', time: '21.00', title: 'Deteksi berikutnya dipasang di mana',
        situation: 'Hari berakhir. Kamu diminta memilih satu sinyal deteksi permanen untuk fraud merchant QRIS.',
        signals: ['Volume merchant baru meledak di hari pertama', 'Nama tampilan mirip merchant mapan', 'Settlement langsung ditarik tunai'],
        choices: [
          { id: 'sinyal-gabungan', label: 'Skor gabungan merchant baru', detail: 'Usia merchant, kemiripan nama, dan ledakan volume dinilai bersama, settlement ditahan bila skor tinggi.', consequence: 'Kombinasi tiga sinyal lemah menjadi deteksi yang tajam dengan false positive kecil, persis pola insiden hari ini.', lesson: 'Ini wilayah model: tidak ada satu sinyal pun yang cukup kuat sendirian, tetapi gabungannya hampir tidak pernah sah.', score: { prevented: 45, friction: 2, minutes: 15 }, next: 'q6' },
          { id: 'batas-volume', label: 'Batas volume keras untuk semua merchant baru', detail: 'Di atas 100 pembayaran sehari langsung diblokir.', consequence: 'Merchant sah yang sedang viral ikut terblokir di hari terbaiknya. Tim produk meminta pengecualian terus-menerus.', lesson: 'Rule keras pada sinyal tunggal menghukum keberhasilan yang sah. Konteks nama dan usia merchant membedakan viral dari gadungan.', score: { prevented: 35, friction: 15, minutes: 15 }, next: 'q6' },
          { id: 'cek-nama-saja', label: 'Cek kemiripan nama saja saat pendaftaran', detail: 'Nama mirip langsung ditolak.', consequence: 'Pelaku memakai nama yang sama sekali berbeda dan tetap menguras pembeli lewat stiker. Deteksi tidak menangkap apa pun.', lesson: 'Satu sinyal yang mudah diganti pelaku bukan pertahanan. Sinyal perilaku jauh lebih sulit dipalsukan daripada nama.', score: { prevented: 5, friction: 3, minutes: 15 }, next: 'q6' },
        ],
      },
      q6: {
        id: 'q6', time: '21.40', title: 'Laporan ke pimpinan',
        situation: 'Pimpinan meminta ringkasan insiden dan satu angka yang paling menggambarkan keberhasilannya.',
        signals: ['Dana diamankan dan dikembalikan', 'Jaringan merchant gadungan diputus', 'Celah onboarding diperbaiki bertahap'],
        choices: [
          { id: 'angka-berpasangan', label: 'Laporkan berpasangan', detail: 'Kerugian dicegah, friksi ke merchant sah, dan waktu dari sinyal pertama sampai settlement ditahan.', consequence: 'Pimpinan melihat gambaran utuh dan menyetujui perbaikan bertahap tanpa menuntut pengetatan membabi buta.', lesson: 'Metrik yang sehat selalu berpasangan. Angka tunggal yang terlihat hebat biasanya menyembunyikan biaya di sisi lain.', score: { prevented: 15, friction: 0, minutes: 10 }, next: 'q-end' },
          { id: 'angka-dicegah', label: 'Laporkan kerugian yang dicegah saja', detail: 'Angka terbesar yang bisa ditampilkan.', consequence: 'Pimpinan senang hari ini, lalu bertanya bulan depan kenapa friksi merchant naik tanpa ada yang pernah melaporkannya.', lesson: 'Memilih angka yang paling bagus adalah cara pelan-pelan kehilangan kepercayaan pimpinan.', score: { prevented: 0, friction: 2, minutes: 10 }, next: 'q-end' },
          { id: 'tanpa-angka', label: 'Ceritakan kronologi tanpa angka', detail: 'Narasi lebih meyakinkan daripada metrik.', consequence: 'Cerita selesai, keputusan tidak lahir. Perbaikan onboarding tertunda karena tidak ada dasar ukur untuk menyetujuinya.', lesson: 'Narasi tanpa angka tidak bisa menjadi dasar keputusan investasi kontrol.', score: { prevented: 0, friction: 2, minutes: 10 }, next: 'q-end' },
        ],
      },
      'q-end': { id: 'q-end', type: 'end', title: 'Insiden QRIS gadungan selesai', summary: 'Fraud merchant dimenangkan di titik pencairan: tahan settlement, cabut stiker dan jaringannya, pulihkan pembeli, lalu tutup celah onboarding secara bertahap. Pembeli tidak pernah boleh menjadi pihak yang membayar kelengahan sistem.' },
    },
  },
];
