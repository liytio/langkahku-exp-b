# Changelog – LangkahKu Eksperimen B

Semua perubahan penting pada proyek ini dicatat di sini. Nomor prompt mengacu pada [`PROMPT_LOG.md`](PROMPT_LOG.md).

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
