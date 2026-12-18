# Perbandingan: PRD Only vs PRD + UX Skill

Dua aplikasi LangkahKu dibangun oleh AI coding agent yang sama (Claude) dari kebutuhan produk yang sama. Yang dibedakan adalah dokumen yang diberikan kepada agent.

| | Eksperimen A – PRD Only | Eksperimen B – PRD + UX Skill |
|---|---|---|
| Dokumen masukan | `PRD.md` | `PRD.md` + UX-SPEC, DESIGN-SYSTEM, INTERACTION-SPEC, ACCEPTANCE-CRITERIA, AGENTS |
| Repo | https://github.com/liytio/langkahku-exp-a | https://github.com/liytio/langkahku-exp-b |
| Website | https://liytio.github.io/langkahku-exp-a/ | https://liytio.github.io/langkahku-exp-b/ |

![Tampilan Eksperimen A, Beranda Eksperimen B, dan Sumber Data Eksperimen B](docs/perbandingan-a-b.png)

## Kesimpulan

Kedua aplikasi memuat ketujuh fitur PRD (F1–F7). Perbedaannya ada pada masalah utama pengguna, yaitu bingung karena angka di jam dan di aplikasi berbeda. Eksperimen A menampilkan 2.650 dan 1.980 tanpa penjelasan. Eksperimen B menyebut asal angka, menunjukkan selisih 670 langkah, dan menjelaskan penyebabnya.

Dokumen UX tidak otomatis membuat hasilnya benar. Agent juga mengikuti kesalahan yang ada di dalam spesifikasi (lihat bagian Temuan).

## Perbandingan pengalaman pengguna

| Aspek | A – PRD Only | B – PRD + UX Skill |
|---|---|---|
| Struktur | 1 halaman | 7 layar, 4 tab navigasi |
| Asal angka utama | Tidak disebutkan | Label “dari HP” / “dari jam” |
| Selisih jam dan HP | Tidak dijelaskan | Kartu peringatan, tombol “Kenapa beda?”, dan penjelasan 3 langkah |
| Tampilan jam | Angka jam saja | Tampilan sekarang dibandingkan dengan usulan “+670 dari HP” |
| Sinkronisasi | Teks tombol berubah, lalu pesan berhasil | 3 tahap, rincian perubahan, waktu terakhir, dan pesan gagal saat offline |
| Riwayat 7 hari | Total per hari; hari terakhir selalu berlabel “Min” | Total, sumber, dan selisih per hari; label mengikuti tanggal |
| Ubah target | Minimal 500, tanpa batas atas | 1.000–50.000, pilihan cepat, dan pesan kesalahan langsung |
| Bagikan | Langsung membagikan teks | Pratinjau dahulu, lalu bagikan atau salin |
| Pengguna baru | Tidak ada pengenalan | 3 kartu pengenalan yang dapat dilewati |

## Hasil pengukuran

Diukur pada 18 Desember 2026 dengan skrip di Chrome headless. Eksperimen A versi 1.0.2 (1 halaman) dan Eksperimen B versi 1.2.0 (12 kondisi layar).

| Ukuran | A | B |
|---|---|---|
| Error JavaScript (lebar 360, 390, 1280px) | 0 | 0 |
| Layout meluber ke samping (lebar 360, 390, 1280px) | 0 | 0 |
| Teks dengan kontras di bawah 4,5:1 (3:1 untuk teks besar), lebar 390px | 3 teks (3,32–4,10:1) | 0 |
| Tombol atau input lebih kecil dari 44px, lebar 390px | 4 | 0 |
| Jumlah baris HTML, CSS, dan JavaScript | 206 | 629 |

## Temuan

1. **PRD menyebut apa yang dibuat, tetapi tidak cara pengguna memahaminya.** PRD meminta angka HP dan jam ditampilkan. Agent memenuhinya, tetapi tidak menjelaskan hubungan kedua angka itu.
2. **Agent mengisi bagian yang kosong dengan asumsi.** Aturan “ambil angka tertinggi” tidak ada di PRD. Di Eksperimen A aturan itu hanya ada di kode, sedangkan di Eksperimen B aturan itu tertulis di UX-SPEC §5 dan dijelaskan kepada pengguna.
3. **Kesalahan spesifikasi ikut terbawa.** UX-SPEC S6 dan AC-08 mewajibkan kalimat “Angka ini sudah termasuk langkah dari HP dan jam”, padahal angka utama hanya mengambil hitungan tertinggi dari salah satu perangkat.
4. **Dokumen bisa saling bertentangan.** Warna HP di DESIGN-SYSTEM semula tidak memenuhi syarat kontras 4,5:1 di INTERACTION-SPEC. Hal ini baru diketahui setelah kontras diukur, dan diperbaiki di versi 1.2.0.
5. **Pengujian tetap diperlukan.** Dua bug pengenalan di Eksperimen B lolos dari checklist penerimaan dan baru diperbaiki di versi 1.0.2.

## Keterbatasan

- Eksperimen B mendapat lebih banyak perbaikan setelah rilis awal, termasuk penyempurnaan tampilan di versi 1.1.0. Sebagian keunggulan visualnya berasal dari perbaikan itu, bukan hanya dari dokumen awal.
- Perbandingan ini berasal dari pemeriksaan kode dan pengukuran otomatis, bukan dari pengguna. Pengaruhnya terhadap kepercayaan pengguna (target PRD: dari 2,8 menjadi minimal 4 dari 5) harus dilihat dari hasil pengujian UX.
- Kedua aplikasi memakai data simulasi.
