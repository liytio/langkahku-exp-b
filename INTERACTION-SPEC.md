# INTERACTION-SPEC – LangkahKu

Spesifikasi interaksi, navigasi, status, dan microcopy.

## 1. Navigasi

- Router berbasis hash: `#/`, `#/sumber`, `#/jam`, `#/riwayat`, `#/sinkron`, `#/bagikan`, `#/kenalan`.
- **BottomNav** tampil di S1, S2, S3, S5. Tidak tampil di S0, S4, S6.
- S4 dan S6 punya tombol kembali (←) yang kembali ke layar sebelumnya (`history.back()`, atau ke `#/` jika tidak ada riwayat).
- Tombol ↻ di header membuka S4 dari layar mana pun.
- Rute tidak dikenal diarahkan ke `#/`.
- Saat berpindah layar, scroll kembali ke atas dan fokus pindah ke judul layar (aksesibilitas).

## 2. Onboarding (S0)

- Tampil otomatis saat aplikasi **pertama kali** dibuka (flag `langkahku-onboarded` di localStorage).
- 3 kartu yang bisa digeser dengan tombol “Lanjut”: (1) HP dan jam sama-sama menghitung langkah, (2) Jam yang dilepas tidak melihat langkah dari HP, (3) LangkahKu menunjukkan dari mana angkamu berasal.
- Tombol “Lewati” di setiap kartu. Kartu terakhir: “Mulai”.
- Bisa dibuka lagi dari tautan “Cara kerja angka langkah” di S2.

## 3. Sinkronisasi (S4)

| Status | Tampilan |
|--------|----------|
| Idle | Waktu sinkron terakhir + tombol “Sinkronkan sekarang”. |
| Berjalan | StepList: “Mengambil data jam…” (±0,8 dtk) → “Mengambil data HP…” (±0,8 dtk) → “Menghitung angka utama…” (±0,4 dtk). Tombol nonaktif. |
| Berhasil | Centang hijau + ringkasan: “+45 dari jam, +30 dari HP. Angka utama sekarang 2.725 (HP).” Tombol “Kembali ke Beranda”. |
| Gagal | Jika `navigator.onLine === false`: “Tidak bisa sinkron karena tidak ada internet.” + tombol “Coba lagi”. Data lama tetap ditampilkan. |

- Setelah berhasil, “Diperbarui HH.MM” di Beranda ikut berubah.

## 4. Target Langkah

- Tombol “Ubah” di kartu progres membuka **Sheet**.
- Input angka, min 1.000, maks 50.000, kelipatan 500; tombol cepat 5.000 / 7.500 / 10.000.
- Validasi langsung: pesan merah di bawah input jika di luar batas; tombol Simpan nonaktif.
- Simpan → sheet tertutup, toast “Target diubah jadi 7.500 langkah”.

## 5. Bagikan (S6)

- Tombol “Bagikan” memakai `navigator.share` jika ada; jika tidak, otomatis salin teks + toast “Teks disalin”.
- Teks yang dibagikan: “Hari ini aku jalan 2.650 langkah (gabungan HP + jam) 🚶 – LangkahKu”.

## 6. Microcopy

| Konteks | Teks |
|---------|------|
| Label sumber | “dari HP” / “dari jam” |
| Peringatan selisih | “Jam kamu baru menampilkan {jam} langkah. {selisih} langkah dari HP belum tampil di jam.” |
| Tombol peringatan | “Kenapa beda?” |
| Tanpa selisih | “Angka di jam dan aplikasi sudah sama ✓” |
| Penjelasan 1 | “Saat jam dilepas, HP di sakumu tetap menghitung langkah.” |
| Penjelasan 2 | “Jam hanya menampilkan langkah yang dihitungnya sendiri, jadi angkanya bisa lebih kecil.” |
| Penjelasan 3 | “LangkahKu memakai hitungan tertinggi dari kedua perangkat sebagai angka utama.” |
| Status sinkron | “Diperbarui {HH.MM}” |

Gunakan bahasa santai dan sapaan “kamu”. Hindari istilah teknis.

## 7. Aksesibilitas

- Target sentuh minimal 44×44 px.
- Kontras teks minimal 4,5:1.
- Warna sumber tidak boleh menjadi satu-satunya penanda: selalu disertai ikon dan teks.
- Toast dan hasil sinkron memakai `aria-live="polite"`.
- Semua tombol ikon punya `aria-label`.
