# LangkahKu – Eksperimen B (UX-Driven: PRD + Skill)

Aplikasi web pendamping pemantau langkah harian. Proyek ini adalah **Eksperimen B** pada tugas Rekayasa Interaksi (Worksheet 12): aplikasi dibangun oleh AI coding agent dengan **konteks lengkap**, yaitu PRD (di bawah ini) ditambah 5 dokumen spesifikasi UX.

| | |
|---|---|
| **Penyusun** | Ragil Tri Prasytio (202310370311369), Kelas B |
| **AI coding agent** | Claude (Anthropic) |
| **Stack** | HTML, Tailwind CSS (CDN), JavaScript tanpa framework |
| **Link website** | https://liytio.github.io/langkahku-exp-b/ |
| **Pembanding** | [Eksperimen A – PRD only](https://github.com/liytio/langkahku-exp-a) |
| **Perbandingan A vs B** | [`PERBANDINGAN.md`](PERBANDINGAN.md) |
| **Riwayat perubahan** | [`CHANGELOG.md`](CHANGELOG.md) |
| **Riwayat prompt** | [`PROMPT_LOG.md`](PROMPT_LOG.md) |

**Menjalankan:** buka [demo](https://liytio.github.io/langkahku-exp-b/), atau buka `index.html` langsung di browser. Tidak ada proses build. Data langkah adalah **data simulasi** (PRD §7).

## Input Dokumentasi (6 Spesifikasi)

| File | Isi |
|------|-----|
| PRD (README ini; salinan asli di [`PRD.md`](PRD.md)) | Kebutuhan produk, isinya sama dengan Eksperimen A |
| [`UX-SPEC.md`](UX-SPEC.md) | Persona, masalah inti, kebutuhan UX, arsitektur informasi, isi setiap layar, user flow |
| [`DESIGN-SYSTEM.md`](DESIGN-SYSTEM.md) | Token warna, tipografi, spasi, dan komponen |
| [`INTERACTION-SPEC.md`](INTERACTION-SPEC.md) | Navigasi, status sinkronisasi, microcopy, aksesibilitas |
| [`ACCEPTANCE-CRITERIA.md`](ACCEPTANCE-CRITERIA.md) | Kriteria penerimaan AC-01 sampai AC-12 |
| [`AGENTS.md`](AGENTS.md) | Instruksi kerja untuk AI coding agent |

**Struktur file kode:**
```
index.html    Kerangka halaman, token Tailwind dari DESIGN-SYSTEM, sheet target, toast
app.js        Data simulasi, aturan angka utama (summarize), router, 7 layar
styles.css    Animasi dan gaya kecil yang tidak praktis dibuat dengan Tailwind
```

---

# PRD – LangkahKu

**Product Requirements Document**
Versi 1.0 · 22 November 2026 · Penyusun: Ragil Tri Prasytio (202310370311369)
Mata kuliah Rekayasa Interaksi – Eksperimen B (UX-Driven: PRD + Skill)

## 1. Ringkasan Produk

LangkahKu adalah aplikasi web pendamping untuk pengguna smartwatch yang memantau aktivitas harian, khususnya jumlah langkah. Aplikasi menampilkan data langkah yang direkam oleh dua perangkat, yaitu smartwatch dan HP, dalam satu tampilan.

## 2. Latar Belakang Masalah

Pengguna smartwatch sering melepas jamnya (saat mandi, wudu, tidur, atau mengisi daya), tetapi tetap membawa HP. Selama jam dilepas, langkah tetap terekam oleh sensor HP. Akibatnya, angka langkah di jam dan di aplikasi pendamping bisa berbeda, dan pengguna bingung angka mana yang benar.

Hasil riset pengguna (8 responden):

- Angka di jam lebih rendah daripada aplikasi pada 5 dari 6 hari pengamatan (selisih 134–2.360 langkah/hari).
- Hanya 2 dari 8 responden yang tahu bahwa langkah dihitung dari gabungan jam dan HP.
- Rata-rata skor kepercayaan terhadap data langkah: 2,8 dari 5.

## 3. Tujuan Produk

1. Menampilkan total langkah harian pengguna secara jelas.
2. Menampilkan data langkah dari HP dan jam.
3. Membantu pengguna memantau target langkah harian.
4. Meningkatkan kepercayaan pengguna terhadap data aktivitas.

## 4. Target Pengguna

Mahasiswa usia 18–24 tahun yang memakai smartwatch dan HP Android, sering melepas jam tetapi selalu membawa HP, dan lebih sering melihat progres di jam daripada membuka aplikasi.

## 5. Fitur Utama

| ID | Fitur | Deskripsi |
|----|-------|-----------|
| F1 | Dashboard hari ini | Menampilkan total langkah hari ini, target, persentase progres, jarak (km), dan kalori. |
| F2 | Sumber data langkah | Menampilkan jumlah langkah yang direkam oleh HP dan oleh jam. |
| F3 | Tampilan jam | Menampilkan angka yang terlihat di layar smartwatch. |
| F4 | Riwayat 7 hari | Menampilkan grafik atau daftar langkah selama 7 hari terakhir. |
| F5 | Sinkronisasi | Tombol untuk menyinkronkan data dari perangkat. |
| F6 | Target langkah | Pengguna dapat mengubah target langkah harian. |
| F7 | Bagikan | Pengguna dapat membagikan ringkasan langkah hari ini. |

## 6. User Stories

- Sebagai pengguna, saya ingin melihat total langkah hari ini agar tahu progres saya.
- Sebagai pengguna, saya ingin melihat langkah dari HP dan jam agar tahu asal data saya.
- Sebagai pengguna, saya ingin melihat riwayat 7 hari agar dapat memantau kebiasaan saya.
- Sebagai pengguna, saya ingin menyinkronkan data agar angkanya terbaru.
- Sebagai pengguna, saya ingin mengatur target langkah sesuai kemampuan saya.
- Sebagai pengguna, saya ingin membagikan ringkasan langkah ke teman atau media sosial.

## 7. Ruang Lingkup

**Termasuk:**
- Aplikasi web satu halaman yang berjalan di browser HP dan laptop.
- Data langkah berupa data simulasi (tidak terhubung ke perangkat asli).

**Tidak termasuk:**
- Integrasi dengan API HUAWEI Health atau perangkat asli.
- Login dan akun pengguna.
- Data kesehatan selain langkah (detak jantung, tidur, dll).

## 8. Kebutuhan Teknis

- HTML, Tailwind CSS (CDN), dan JavaScript tanpa framework dan tanpa proses build.
- Dapat dibuka langsung di browser atau di-hosting di GitHub Pages.
- Target pengguna disimpan di browser (localStorage).

## 9. Ukuran Keberhasilan

- Pengguna dapat menyebutkan total langkah hari ini dalam waktu kurang dari 5 detik.
- Pengguna dapat menyebutkan sumber data langkah (HP atau jam).
- Skor kepercayaan pengguna terhadap data meningkat dari 2,8 menjadi ≥ 4 dari 5.

---

## Layar

| ID | Layar | Rute |
|----|-------|------|
| S0 | Kenalan (onboarding) | `#/kenalan` |
| S1 | Beranda | `#/` |
| S2 | Sumber Data | `#/sumber` |
| S3 | Pratinjau Jam | `#/jam` |
| S4 | Sinkronisasi | `#/sinkron` |
| S5 | Riwayat 7 Hari | `#/riwayat` |
| S6 | Bagikan | `#/bagikan` |

**User flow utama:** Kenalan → Beranda → (peringatan selisih) “Kenapa beda?” → Sumber Data → Sinkronkan → Beranda → Bagikan.

## Checklist Kriteria Penerimaan

- [x] AC-01 Angka utama dan asalnya tampil di Beranda tanpa scroll
- [x] AC-02 Kartu peringatan selisih jam + tombol “Kenapa beda?”
- [x] AC-03 Perbandingan HP vs jam, lencana “Dipakai”, dan 3 kalimat penjelasan
- [x] AC-04 Sumber Data dapat dicapai dalam 1 ketukan dari Beranda
- [x] AC-05 Pratinjau jam “Sekarang” vs “Usulan” dengan penanda “+670 dari HP”
- [x] AC-06 Sinkronisasi 3 tahap, ringkasan perubahan, waktu terbaru, dan status gagal saat offline
- [x] AC-07 Riwayat 7 hari per sumber dengan selisih jam
- [x] AC-08 Pratinjau bagikan dengan kalimat konfirmasi, Web Share / salin teks
- [x] AC-09 Onboarding 3 kartu, dapat dilewati, hanya muncul sekali
- [x] AC-10 Ubah target lewat sheet dengan validasi 1.000–50.000
- [x] AC-11 Warna HP (sky) dan jam (violet) konsisten, selalu disertai ikon/teks
- [x] AC-12 7 layar saling terhubung, rute tak dikenal kembali ke Beranda, tanpa error console, dicek pada 360px, 390px, dan 1280px

## Catatan Temuan

Pada layar Bagikan, kalimat “Angka ini sudah termasuk langkah dari HP dan jam” dan teks “gabungan HP + jam” diwajibkan oleh UX-SPEC S6 dan AC-08. Padahal aturan data di UX-SPEC §5 memakai **hitungan tertinggi** dari kedua perangkat, bukan penjumlahan atau penggabungan. Ketidaksesuaian ini berasal dari spesifikasi, bukan dari kode, dan sengaja dibiarkan sebagai temuan eksperimen.
