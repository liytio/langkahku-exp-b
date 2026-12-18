# ACCEPTANCE-CRITERIA – LangkahKu

Kriteria penerimaan. Aplikasi dianggap selesai jika **semua** kriteria terpenuhi. Format: Given / When / Then.

## AC-01 Angka utama dan asalnya (UXR-01, UXR-03)
- **Given** data hari ini HP 2.650 dan jam 1.980
- **When** pengguna membuka Beranda
- **Then** angka utama “2.650” tampil di bagian atas tanpa scroll, disertai label “dari HP”, dan chip HP 2.650 serta chip jam 1.980 terlihat.

## AC-02 Peringatan selisih (UXR-02)
- **Given** angka utama lebih besar dari angka jam
- **When** Beranda tampil
- **Then** kartu peringatan berisi “Jam kamu baru menampilkan 1.980 langkah. 670 langkah dari HP belum tampil di jam.” dengan tombol “Kenapa beda?” menuju `#/sumber`.
- **And** jika tidak ada selisih, tampil “Angka di jam dan aplikasi sudah sama ✓”.

## AC-03 Penjelasan perbedaan (UXR-04)
- **Given** pengguna di layar Sumber Data
- **Then** tampil perbandingan HP vs jam, lencana “Dipakai” pada sumber utama, dan 3 kalimat penjelasan sesuai INTERACTION-SPEC §6.

## AC-04 Rincian sumber mudah ditemukan (UXR-06)
- **Then** layar Sumber Data dapat dicapai dalam ≤ 1 ketukan dari Beranda (tab bawah atau tombol “Kenapa beda?”).

## AC-05 Pratinjau jam (UXR-01, UXR-02)
- **Given** pengguna di layar Pratinjau Jam
- **Then** tampil dua jam: “Sekarang” menampilkan 1.980 dan “Usulan” menampilkan 2.650 dengan penanda “+670 dari HP”.

## AC-06 Sinkronisasi transparan (UXR-05)
- **When** pengguna menekan “Sinkronkan sekarang”
- **Then** tiga tahap proses tampil berurutan, lalu ringkasan perubahan per sumber dan angka utama baru.
- **And** “Diperbarui HH.MM” di Beranda berubah ke waktu terbaru.
- **And** saat offline, tampil pesan gagal dan tombol “Coba lagi”.

## AC-07 Riwayat per sumber (UXR-03, UXR-04)
- **Then** layar Riwayat menampilkan 7 hari dengan angka utama, sumber, angka jam, dan selisih untuk setiap hari, serta grafik yang membedakan bagian yang tidak tampil di jam.

## AC-08 Bagikan dengan yakin (UXR-07)
- **Then** layar Bagikan menampilkan pratinjau angka utama, tanggal, dan sumber, serta kalimat “Angka ini sudah termasuk langkah dari HP dan jam.”
- **And** tombol Bagikan memakai Web Share atau menyalin teks dengan toast konfirmasi.

## AC-09 Onboarding (UXR-08)
- **Given** aplikasi pertama kali dibuka
- **Then** layar Kenalan 3 kartu tampil, dapat dilewati, dan tidak muncul lagi setelah selesai.

## AC-10 Target langkah
- **Then** target dapat diubah lewat sheet dengan validasi 1.000–50.000, tersimpan di localStorage, dan progres diperbarui.

## AC-11 Konsistensi visual
- **Then** warna HP (sky) dan jam (violet) konsisten di semua layar, dan setiap penanda warna disertai ikon/teks.

## AC-12 Navigasi dan kualitas
- **Then** minimal 5 layar saling terhubung lewat BottomNav dan tombol; rute tak dikenal kembali ke Beranda.
- **And** tidak ada error di console; tampilan rapi pada lebar 360px dan 1280px.
