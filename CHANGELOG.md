# Changelog – LangkahKu Eksperimen B

Semua perubahan penting pada proyek ini dicatat di sini. Nomor prompt mengacu pada [`PROMPT_LOG.md`](PROMPT_LOG.md).

## [1.2.0] – 2026-12-18

### Diperbaiki
- **Kontras teks di bawah 4,5:1** (`index.html`, `app.js`, `DESIGN-SYSTEM.md`)
  - **Akar masalah:** Token `phone` (#0284C7) hanya 4,10:1 di atas kartu putih dan 3,57:1 di atas chip HP. Label Jarak/Kalori (4,34:1) dan pil di kartu Bagikan (3,63:1) juga kurang. Versi 1.1.0 hanya memperbaiki sebagian.
  - **Solusi:** Token `phone` menjadi #0369A1 (sky-700), label Jarak/Kalori memakai `ink/70`, dan pil kartu Bagikan memakai latar `ink/25`.

### Dokumentasi
- Nama dokumen disesuaikan dengan ketentuan pengumpulan: `ACCEPTANCE.md` → `ACCEPTANCE-CRITERIA.md`, `DESIGN-SYS.md` → `DESIGN-SYSTEM.md`, `INTERACTION.md` → `INTERACTION-SPEC.md`. Catatan versi lama tetap memakai nama lama.
- Menambahkan `PERBANDINGAN.md` dan gambar perbandingan Eksperimen A dan B.

### Diuji
- 12 kondisi layar di lebar 360px, 390px, dan 1280px: tidak ada error JavaScript dan tidak ada layout yang meluber. Di 390px semua teks memenuhi syarat kontras dan semua tombol minimal 44px. (Prompt 6)

## [1.1.0] – 2026-11-30

### Diubah – Penyempurnaan tampilan (`index.html`, `app.js`, `styles.css`)
- **Ikon:** emoji (📱 ⌚ ⌂ ⇄ ▤ ↻ ↗ ⚠ ⓘ) yang tampil berbeda di tiap perangkat diganti ikon garis SVG stroke 2px sesuai DESIGN-SYS §4. Ditambahkan logo dan favicon.
- **Beranda:** bar komposisi di bawah angka utama (ungu = tampil di jam, biru muda = tambahan dari HP), cincin progres lebih besar, ikon pada jarak dan kalori.
- **Sumber Data:** penjelasan 3 langkah ditampilkan sebagai alur dengan ikon HP → jam → angka utama.
- **Pratinjau Jam:** tiruan smartwatch dengan tali, bezel, dan jam; penanda “+670 dari HP” berbentuk pil. Ukuran jam tidak lagi memakai `scale`, sehingga muat di lebar 360px.
- **Sinkronisasi:** ilustrasi jam ↔ HP; status tiap tahap memakai ikon centang/berputar/silang.
- **Riwayat:** garis target putus-putus di grafik, bar komposisi kecil di setiap baris rincian.
- **Bagikan:** kartu berlatar `primary` solid (sebelumnya gradasi ke teal-500 dengan kontras teks putih kurang).
- **Navigasi bawah:** tab aktif ditandai latar `primary-soft` di belakang ikon.

### Diperbaiki – Kepatuhan pada DESIGN-SYS dan INTERACTION
- Warna di luar token (`teal-500`, `teal-800`, `sky-300`, `emerald-300`, `amber-300`, `slate-*`) diganti token atau turunan opasitasnya (`primary/90`, `ink/10`, `warn/30`, dll.).
- Teks sekunder di atas latar `bg` memakai `ink/70`, karena `muted` (#64748B) di atas `bg` (#F1F5F9) hanya ±4,3:1, di bawah syarat 4,5:1 di INTERACTION §7. Teks `muted` tetap dipakai di atas kartu putih (±4,8:1).
- Cincin progres sekarang terbaca screen reader (`role="img"` + `aria-label`). Grafik riwayat, bar komposisi, dan pratinjau jam punya teks alternatif.
- Animasi dimatikan untuk pengguna dengan `prefers-reduced-motion`.

### Tidak diubah
- Aturan data (`summarize()`), microcopy, alur, dan rute tetap sama. Tampilan dicek lewat screenshot, terutama di lebar 390px. Pemeriksaan lengkap di 360px, 390px, dan 1280px baru dilakukan di versi 1.2.0. (Prompt 5)

## [1.0.2] – 2026-11-30

### Diperbaiki
- **Onboarding macet saat aplikasi dibuka dengan alamat berakhiran `#/`** (`app.js`)
  - **Akar masalah:** Pengguna baru yang membuka `#/` dialihkan ke layar Kenalan tanpa mengubah alamat. Tombol “Mulai”/“Lewati” mengisi `location.hash = '#/'`, yang nilainya sama, sehingga browser tidak memicu `hashchange` dan layar tidak berpindah.
  - **Solusi:** Jika alamat sudah `#/`, `onboardDone()` memanggil `route()` langsung.
- **Onboarding muncul terus jika localStorage diblokir** (`app.js`)
  - **Akar masalah:** Status “sudah onboarding” hanya dibaca dari localStorage. Jika penyimpanan diblokir (misalnya sebagian mode privat), statusnya selalu kosong dan Beranda selalu dialihkan ke layar Kenalan.
  - **Solusi:** Status disimpan juga di memori (`state.onboarded`), sehingga onboarding tetap selesai selama sesi berjalan.
- Kedua perbaikan diuji dengan simulasi: pada versi 1.0.1 kedua skenario gagal, pada versi 1.0.2 lulus. (Prompt 4)

### Dokumentasi
- `README.md` sekarang memuat PRD lengkap (bagian 1–9), info proyek, link demo, daftar layar, checklist AC, dan catatan temuan.
- Changelog dipindahkan dari `README.md` ke file `CHANGELOG.md` ini; `AGENTS.md` disesuaikan. (Prompt 4)

## [1.0.1] – 2026-11-22

### Diperbaiki
- **Navigasi tombol kembali dan penanda pratinjau jam** (`app.js`) (Prompt 3)
  - **Akar masalah:** Data riwayat disimpan dalam variabel global bernama `history`, sehingga menutupi objek bawaan `window.history`. Akibatnya, tombol kembali (←) di layar Sinkronisasi dan Bagikan berisiko membaca panjang array data, bukan riwayat navigasi browser. Selain itu, teks “+670 dari HP” pada jam usulan terlalu panjang dan keluar dari lingkaran jam di layar kecil.
  - **Solusi:** Mengganti nama variabel menjadi `days` dan memanggil `window.history.back()` secara eksplisit. Teks penanda pada jam dipecah menjadi dua baris dengan ukuran 10px agar tetap di dalam lingkaran.

## [1.0.0] – 2026-11-22

### Ditambahkan
- Lima dokumen spesifikasi: `UX-SPEC.md`, `DESIGN-SYS.md`, `INTERACTION.md`, `ACCEPTANCE.md`, `AGENTS.md`. (Prompt 1)
- Rilis awal aplikasi berdasarkan 6 dokumen spesifikasi (`index.html`, `app.js`, `styles.css`). (Prompt 2)
  - Router hash dengan 7 layar (S0–S6) dan BottomNav 4 tab.
  - Satu fungsi `summarize()` untuk angka utama, sumber, dan selisih sesuai UX-SPEC §5.
  - Token warna dan komponen sesuai DESIGN-SYS (SourceChip, WarnCard, CompareBar, ProgressRing, WatchFace, Sheet, Toast).
  - Microcopy, status sinkronisasi, dan aksesibilitas sesuai INTERACTION.
