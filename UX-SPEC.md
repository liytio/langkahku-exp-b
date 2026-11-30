# UX-SPEC – LangkahKu

Spesifikasi pengalaman pengguna. Dokumen ini melengkapi `PRD.md` dengan hasil riset UX (Worksheet 1–8): siapa penggunanya, masalah apa yang diselesaikan, layar apa saja yang dibutuhkan, dan apa isi setiap layar.

---

## 1. Persona

**Bima, 21 tahun – “Si Lirik Jam”** (Worksheet 6)

- Mahasiswa, memakai smartwatch dan HP Android.
- Sering melepas jam saat wudu, mandi, makan, rebahan, atau tidur, tetapi HP selalu dibawa.
- Lebih sering **melirik jam** daripada membuka aplikasi; aplikasi dibuka sekitar seminggu sekali.
- Tidak tahu dari mana angka langkah berasal. Kutipan: *“Percaya aja, kurang tahu kalau masalah langkah, yaudah aja.”*
- Sebagian pengguna sejenis memakai Strava dan senang membagikan aktivitas.

## 2. Masalah Inti

Pengguna merasa datanya sudah benar karena melihatnya di jam, padahal angka di jam **tidak mencakup langkah yang direkam HP** saat jam dilepas. Ketika perbedaan akhirnya terlihat, tidak ada penjelasan maupun cara yang jelas untuk memahaminya.

Bukti riset: angka jam lebih rendah daripada aplikasi pada 5 dari 6 hari (selisih 134–2.360 langkah); hanya 2 dari 8 responden tahu sumber datanya; skor kepercayaan 2,8/5.

## 3. Kebutuhan UX (dari Worksheet 8)

| Kode | Kebutuhan | Prioritas |
|------|-----------|-----------|
| UXR-01 | Pengguna mengetahui total langkah harian yang utuh saat melihat jam. | Must |
| UXR-02 | Pengguna menyadari ada aktivitas yang belum tercakup di perangkat yang sedang dilihat. | Must |
| UXR-03 | Pengguna memahami asal angka langkah (jam, HP, atau keduanya) langsung dari tampilan utama. | Must |
| UXR-04 | Pengguna memahami alasan angka berbeda dengan bahasa sederhana. | Should |
| UXR-05 | Pengguna tahu data sudah terbaru dan apa yang berubah setelah sinkronisasi. | Should |
| UXR-06 | Pengguna menemukan rincian sumber data dengan cepat (≤ 30 detik). | Should |
| UXR-07 | Pengguna yakin angka yang dibagikan adalah angka yang benar. | Could |
| UXR-08 | Pengguna baru memahami sejak awal bahwa HP ikut menghitung langkah. | Could |

## 4. Prinsip Desain

1. **Angka utama selalu disertai asalnya.** Tidak boleh ada angka langkah tanpa label sumber di dekatnya.
2. **Perbedaan ditampilkan, bukan disembunyikan.** Jika angka jam lebih kecil dari angka utama, tampilkan selisihnya.
3. **Jelaskan dengan bahasa sehari-hari.** Hindari istilah teknis seperti “sensor fusion” atau “agregasi”.
4. **Sekali lirik cukup.** Informasi terpenting harus terbaca dalam 5 detik tanpa scroll.
5. **Selalu ada langkah berikutnya.** Setiap peringatan punya tombol tindakan (lihat rincian, sinkronkan).

## 5. Aturan Data (Single Source of Truth)

- **Angka utama** = hitungan tertinggi antara HP dan jam pada hari itu.
- **Sumber utama** = perangkat dengan hitungan tertinggi.
- **Selisih jam** = angka utama − hitungan jam. Jika > 0, jam belum menampilkan sebagian langkah.
- Jarak = langkah × 0,71 m; kalori = langkah × 0,033 kkal.
- Data adalah **data simulasi** (lihat PRD bagian 7).

## 6. Arsitektur Informasi

```
LangkahKu
├── Kenalan (onboarding, hanya saat pertama dibuka)
├── Beranda ............ tab 1
│   ├── Ubah target (sheet)
│   └── Bagikan ........ layar
├── Sumber Data ........ tab 2
├── Pratinjau Jam ...... tab 3
├── Riwayat ............ tab 4
└── Sinkronisasi ....... dari tombol di header
```

## 7. Layar

Minimal 5 layar yang saling terhubung. Rute memakai hash (`#/...`).

| ID | Layar | Rute | Tujuan | UXR |
|----|-------|------|--------|-----|
| S0 | Kenalan | `#/kenalan` | Menjelaskan bahwa HP dan jam sama-sama menghitung langkah. | 08 |
| S1 | Beranda | `#/` | Total hari ini + asal angka + peringatan selisih jam. | 01, 02, 03 |
| S2 | Sumber Data | `#/sumber` | Rincian HP vs jam dan penjelasan perbedaan. | 03, 04, 06 |
| S3 | Pratinjau Jam | `#/jam` | Membandingkan tampilan jam saat ini vs tampilan yang diusulkan. | 01, 02 |
| S4 | Sinkronisasi | `#/sinkron` | Status, waktu terakhir, dan apa yang berubah. | 05 |
| S5 | Riwayat | `#/riwayat` | 7 hari terakhir per sumber, termasuk selisih jam. | 03, 04 |
| S6 | Bagikan | `#/bagikan` | Konfirmasi angka akhir dan sumbernya sebelum dibagikan. | 07 |

### S1 Beranda – isi wajib
- Angka utama besar + label sumber, contoh: “2.650 langkah · dari HP”.
- Baris komposisi: chip HP dan chip jam dengan angka masing-masing.
- **Kartu peringatan** jika selisih jam > 0: “Jam kamu baru menampilkan 1.980 langkah. 670 langkah dari HP belum tampil di jam.” Tombol: “Kenapa beda?” → S2.
- Progres target (cincin/bar) + jarak + kalori.
- Status sinkron singkat: “Diperbarui 18.45”.
- Tombol “Bagikan” → S6.

### S2 Sumber Data – isi wajib
- Batang perbandingan HP vs jam dengan angka.
- Penanda perangkat yang dipakai sebagai angka utama.
- Penjelasan 3 langkah: (1) saat jam dilepas, HP tetap menghitung; (2) jam hanya menampilkan hitungannya sendiri; (3) LangkahKu memakai hitungan tertinggi.
- Tombol “Sinkronkan sekarang” → S4.

### S3 Pratinjau Jam – isi wajib
- Dua jam berdampingan: **Sekarang** (hanya hitungan jam) dan **Usulan** (angka utama + penanda “+670 dari HP”).
- Keterangan singkat mengapa usulan lebih jelas.

### S4 Sinkronisasi – isi wajib
- Waktu sinkron terakhir.
- Proses bertahap yang terlihat: “Mengambil data jam… → Mengambil data HP… → Selesai”.
- Ringkasan perubahan: “+45 dari jam, +30 dari HP. Angka utama sekarang 2.725 (HP).”
- Kondisi gagal (offline): pesan jelas + tombol “Coba lagi”.

### S5 Riwayat – isi wajib
- Grafik 7 hari berupa batang angka utama, dengan penanda bagian yang tidak tampil di jam.
- Daftar per hari: angka utama, sumber, angka jam, selisih.

### S6 Bagikan – isi wajib
- Pratinjau kartu yang akan dibagikan: angka utama, tanggal, sumber.
- Kalimat konfirmasi: “Angka ini sudah termasuk langkah dari HP dan jam.”
- Tombol “Bagikan” (Web Share) dan “Salin teks”.

## 8. User Flow Utama

```
Buka aplikasi
  └─(pertama kali)→ S0 Kenalan → S1 Beranda
S1 Beranda ── lihat peringatan selisih ──→ S2 Sumber Data
S2 Sumber Data ── “Sinkronkan sekarang” ──→ S4 Sinkronisasi ──→ kembali ke S1 (angka terbaru)
S1 Beranda ── “Bagikan” ──→ S6 Bagikan ──→ selesai
Tab bawah: S1 ↔ S2 ↔ S3 ↔ S5
```
