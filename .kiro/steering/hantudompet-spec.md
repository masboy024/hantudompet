# SPEC — HantuDompet (Kiroween 2026, kategori Costume Contest)

Ditulis 30 Nov 2026 sebagai persiapan build. Status: SPESIFIKASI v1 — belum ada kode final. Build dilakukan dengan Kiro setelah kredit masuk (lihat `KIRO-PLAN.md`).

## 1. Konsep dalam satu kalimat

HantuDompet adalah teman pengeluaran harian ber-UI rumah hantu: catat pengeluaran dalam hitungan detik, kategorisasi AI, pengingat sebelum "hantu tanggal tua" menyerang — budgeting harian dibungkus tema horor yang dipoles sampai terasa seperti ritual, bukan kewajiban.

Deskripsi resmi (identik dengan formulir kredit): *"HantuDompet is a tiny daily expense companion with a polished haunted-house UI: log spending in seconds, let Kiro-powered AI categorise it and nudge you before payday ghosts strike. Built fresh with Kiro, it turns boring budgeting into a daily ritual you'll actually keep."*

## 2. Prinsip produk

1. **Cepat di atas lengkap.** Mencatat satu pengeluaran maksimal 3 ketukan / 5 detik. Bila mencatat terasa berat, app-nya mati — titik.
2. **Lokal dulu, tanpa backend berbayar.** Semua data hidup di perangkat pengguna (localStorage/IndexedDB). Tidak ada server, tidak ada akun, tidak ada biaya jalan.
3. **Tema bukan tempelan.** Setiap layar, kata, dan animasi konsisten rumah hantu — tema adalah fitur utama kategori Costume Contest, bukan skin.
4. **Jujur soal AI.** Kategorisasi memakai aturan lokal (kata kunci + riwayat pilihan pengguna) yang dipresentasikan apa adanya; tidak ada panggilan API berbayar. Narasi "Kiro-powered" merujuk pada proses pembangunan dengan Kiro, dan copy di dalam app tidak mengklaim AI awan yang tidak ada.

## 3. Fitur inti v1 (wajib ada)

### 3.1 Input pengeluaran cepat ("Panggil Arwah Catatan")
- Form satu layar: nominal (keypad besar), kategori (chip ikon), catatan opsional 1 baris, tombol "Catat" raksasa.
- Kategori terpilih otomatis dari tebakan sistem (lihat 3.2) — pengguna boleh mengganti dengan 1 ketukan.
- Dukungan input teks bebas gaya "kopi 25rb" → nominal + kategori terurai otomatis (parser sederhana: angka + kata kunci kategori).
- Tanggal/waktu otomatis = sekarang; bisa digeser ke "kemarin" dengan 1 ketukan.
- Umpan balik instan: animasi hantu kecil melayang + bunyi klik lembut (opsional, bisa dimatikan).

### 3.2 Kategorisasi
- 8 kategori tetap: Makan & Minum, Transport, Belanja, Tagihan, Hiburan, Kesehatan, Pendidikan, Lainnya.
- Mesin aturan lokal: kamus kata kunci Bahasa Indonesia per kategori (mis. "kopi, nasi, bakso" → Makan & Minum; "bensin, ojol, parkir" → Transport).
- Belajar dari koreksi: bila pengguna mengganti kategori untuk kata yang sama 2 kali, kata itu dipetakan ke kategori baru (disimpan sebagai aturan pribadi di penyimpanan lokal).
- Bila tak ada kata kunci cocok: default "Lainnya" dan chip kategori tetap ditampilkan mencolok agar mudah dikoreksi.

### 3.3 Ringkasan harian & mingguan ("Laporan Penjaga Makam")
- Kartu hari ini: total keluar hari ini, jumlah transaksi, kategori terbesar hari ini.
- Tampilan mingguan: total 7 hari terakhir, grafik batang sederhana per hari (div/CSS murni, tanpa library grafik), kategori teratas minggu ini.
- Perbandingan ringan: minggu ini vs minggu lalu (naik/turun dalam % + kalimat copy bertema).

### 3.4 Anggaran + peringatan ambang ("Jimat Anggaran")
- Pengguna menetapkan anggaran harian dan/atau bulanan (angka bebas, default saran: harian Rp100.000).
- Indikator kemajuan anggaran berupa "lilin" yang menyusut: hijau → kuning saat ≥75% terpakai → merah + animasi bergetar saat ≥100%.
- Peringatan ambang di dalam app (banner + karakter hantu penjaga) pada 75%, 90%, 100%: copy menohok tapi sopan, tanpa kata kasar.
- Proyeksi "hantu tanggal tua": bila laju belanja 7 hari terakhir dipertahankan, app memperkirakan tanggal anggaran bulanan habis sebelum akhir bulan dan menampilkannya sebagai peringatan dini.

### 3.5 Streak ritual harian ("Ritual Malam")
- Streak = jumlah hari berurutan pengguna mencatat minimal 1 pengeluaran (atau menegaskan "hari tanpa pengeluaran" dengan 1 ketukan).
- Tampilan streak: deretan lilin menyala per hari; lilin hari ini menyala setelah ritual selesai.
- Streak putus → lilin padam + copy penyemangat untuk mulai lagi besok, tanpa hukuman/guilt-trip berlebihan.
- Tonggak 3, 7, 14, 30 hari: lencana bertema (Kuntilanak Ramah, Penjaga Gerbang, dst. — nama final saat build).

## 4. Di luar cakupan v1 (batas tegas)

- TIDAK ada: akun/login, sinkronisasi awan, backend, basis data server, API berbayar.
- TIDAK ada: pemasukan/gaji, multi-dompet, multi-mata-uang (hanya Rupiah), utang/piutang.
- TIDAK ada: impor/ekspor bank, OCR struk, notifikasi push/sistem (peringatan hanya di dalam app saat dibuka).
- TIDAK ada: mode multi-pengguna/keluarga, berbagi data.
- Ekspor/impor JSON lokal: OPSIONAL bila sesi build berlebih — bukan syarat v1 lolos submit.
- Pemasukan boleh dicatat sebagai "catatan negatif" sederhana? TIDAK — v1 murni pengeluaran agar scope tidak melebar.

## 5. Tema UI rumah hantu

### 5.1 Palet warna
- Latar utama: ungu-hitam pekat `#14101f` → gradasi `#1d1533` (malam di rumah tua).
- Permukaan kartu: `#241b3d` dengan tepi `#3a2c5f`.
- Aksen utama: hijau hantu `#8affd1` (teks sorotan, streak, tombol utama).
- Aksen sekunder: oranye labu `#ffb347` (peringatan ringan, kategori).
- Bahaya: merah darah lembut `#ff6b81` (anggaran jebol).
- Teks utama: `#efeaff`; teks redup: `#9d92c4`.
- Aturan: kontras teks terhadap latar minimal terbaca jelas; warna bahaya tidak dipakai untuk dekorasi.

### 5.2 Elemen visual
- Maskot: hantu kecil ramah ("Si Dompet") digambar SVG/CSS murni — melayang (animasi float lambat), ekspresi berubah mengikuti status anggaran (senyum → cemas → pucat).
- Tekstur: siluet rumah tua + bulan di header (SVG inline), kabut tipis di kaki layar (gradasi), lilin sebagai metafora visual anggaran & streak.
- Tipografi: font display bertema (mis. Google Fonts "Creepster" hanya untuk judul besar — hemat, satu weight) + font teks bersih (system sans / "Inter") untuk angka dan isi. Bila font eksternal bermasalah offline, fallback wajib tetap rapi.
- Gerakan: transisi 150–250 ms, animasi melayang maskot, lilin bergetar saat anggaran kritis. Semua animasi berhenti bila `prefers-reduced-motion`.
- Ikon kategori: emoji/ikon SVG sederhana konsisten satu gaya; tidak mencampur banyak set ikon.

### 5.3 Nada copy (Bahasa Indonesia)
- Santai, akrab, sedikit seram tapi ramah — seperti hantu baik hati yang menjaga dompet.
- Contoh: kosong harian → "Rumah masih sepi… belum ada pengeluaran yang gentayangan hari ini."; anggaran 90% → "Lilinmu tinggal sumbu, hati-hati, hantu tanggal tua sudah mengintip."; streak 7 → "7 malam berturut-turut ritualmu terjaga. Para penghuni rumah bangga."
- Dilarang: kata kasar, menakut-nakuti soal kemiskinan, janji finansial ("pasti kaya"), saran investasi.

## 6. Layar per layar

1. **Beranda / Ruang Utama** — maskot + status hari ini (total keluar, sisa anggaran harian sebagai lilin), tombol besar "Catat Pengeluaran", deretan streak lilin, banner peringatan ambang bila aktif.
2. **Catat (modal/layar geser)** — input teks bebas + parser, keypad nominal, chip kategori (tebakan terpratandai), catatan opsional, tombol Catat. Selesai → animasi maskot + kembali ke Beranda dengan kartu hari ini terbarui.
3. **Riwayat / Lorong Catatan** — daftar transaksi dikelompokkan per hari (terbaru di atas), geser/ketuk untuk ubah kategori atau hapus (dengan konfirmasi), total per hari terlihat.
4. **Ringkasan / Laporan Penjaga Makam** — kartu mingguan, grafik batang 7 hari, kategori teratas, perbandingan minggu lalu, proyeksi hantu tanggal tua.
5. **Pengaturan / Ruang Bawah Tanah** — anggaran harian & bulanan, kelola kamus kata kunci pribadi (lihat/hapus aturan hasil belajar), tombol "hari tanpa pengeluaran", ekspor/impor JSON (bila masuk build), hapus semua data (konfirmasi dua langkah), tentang app + kredit "Dibangun dengan Kiro".

Navigasi: bilah bawah 4 tujuan (Beranda, Riwayat, Ringkasan, Pengaturan) + tombol Catat menonjol di tengah. Satu tangan, ibu jari — target pengguna HP.

## 7. Model data lokal

Penyimpanan utama: **localStorage** untuk v1 (volume kecil: ratusan catatan/bulan ≈ jauh di bawah kuota 5 MB). IndexedDB hanya bila build menemukan kebutuhan nyata (tidak direncanakan v1).

Kunci & bentuk data:
- `hd.expenses.v1` — array catatan: `{ id, ts (epoch ms), amount (integer Rupiah), category (id kategori), note (string ≤80), source: "manual"|"quicktext" }`.
- `hd.budget.v1` — `{ daily: number|null, monthly: number|null }`.
- `hd.rules.v1` — kamus pribadi hasil belajar: `{ "<kata>": "<categoryId>" }` (menimpa kamus bawaan).
- `hd.streak.v1` — `{ lastRitualDate: "YYYY-MM-DD", streak: number, best: number, badges: ["3","7",...] }`.
- `hd.settings.v1` — `{ soundOn: bool, reducedMotion: bool }`.

Aturan data:
- Semua tanggal lokal pengguna (Asia/Makassar di perangkat Masboy; app memakai zona waktu perangkat, bukan hardcode).
- Nominal selalu integer Rupiah ≥ 1; nominal tidak valid ditolak dengan pesan ramah.
- Menghapus semua data = menghapus kelima kunci di atas; tidak ada data yang keluar perangkat.
- Skema berversi (`v1`) agar migrasi masa depan tidak merusak data lama.

## 8. Teknologi (rencana, dikunci saat build)

- Web app statis satu folder: HTML + CSS + JavaScript vanilla (ES modules), tanpa langkah build, tanpa dependensi runtime — bisa di-host gratis (GitHub Pages) dan dibuka dari `file://`/server statis mana pun.
- Alasan: deadline 5 Des 06.00 WITA; nol dependensi = nol risiko instalasi; sesuai pola proyek statis yang sudah terbukti di workspace ini.
- Bila Kiro menyarankan framework, terima hanya bila tidak menambah langkah build untuk juri menjalankan app.

## 9. Kriteria lolos v1 (definition of done)

- [ ] Catat pengeluaran ≤5 detik dari Beranda, termasuk lewat teks bebas "kopi 25rb".
- [ ] Kategorisasi tebakan benar untuk ≥20 frasa uji umum Bahasa Indonesia; koreksi pengguna tersimpan sebagai aturan.
- [ ] Ringkasan harian + mingguan tampil benar dari data uji (≥10 catatan lintas 7 hari).
- [ ] Anggaran: peringatan 75/90/100% muncul; proyeksi tanggal habis tampil.
- [ ] Streak bertambah setelah ritual, putus setelah hari kosong, lencana 3/7 hari muncul.
- [ ] Tema konsisten di 5 layar; maskot berubah ekspresi mengikuti status anggaran.
- [ ] Data bertahan setelah refresh; hapus data bekerja; app jalan penuh offline setelah muat pertama.
- [ ] Repo publik memuat folder `/.kiro` di root + lisensi open source (syarat hackathon — lihat KIRO-PLAN.md).
