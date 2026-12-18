# AGENTS.md – Panduan untuk AI Coding Agent

Kamu adalah AI coding agent yang membangun **LangkahKu**. Baca dokumen di repo ini sebelum menulis kode.

## Urutan membaca
1. `PRD.md` – apa produknya dan fitur apa saja.
2. `UX-SPEC.md` – persona, masalah, kebutuhan UX, arsitektur informasi, dan isi setiap layar.
3. `DESIGN-SYSTEM.md` – warna, tipografi, spasi, dan komponen. **Gunakan token yang ada; jangan menambah warna baru.**
4. `INTERACTION-SPEC.md` – navigasi, status, microcopy, dan aksesibilitas. **Gunakan microcopy persis seperti tertulis.**
5. `ACCEPTANCE-CRITERIA.md` – definisi selesai. Periksa setiap kriteria sebelum menyatakan pekerjaan selesai.

Jika dokumen saling bertentangan, urutan prioritas: ACCEPTANCE-CRITERIA > INTERACTION-SPEC > UX-SPEC > DESIGN-SYSTEM > PRD.

## Batasan teknis
- HTML + Tailwind CSS (CDN, dengan `tailwind.config` berisi token dari DESIGN-SYSTEM) + JavaScript murni. Tanpa framework dan tanpa proses build.
- File: `index.html`, `app.js`. Boleh menambah `styles.css` untuk gaya kecil yang tidak bisa dibuat dengan Tailwind.
- Semua data adalah simulasi di `app.js`. Tidak ada panggilan API eksternal.
- Akses `localStorage` selalu dibungkus `try/catch`.
- Harus bisa dibuka langsung dari file dan dari GitHub Pages.

## Aturan kerja
- Jangan menambah fitur di luar PRD dan UX-SPEC.
- Hitung angka utama, sumber, dan selisih **hanya** dengan aturan di UX-SPEC §5, dari satu fungsi yang sama.
- Setiap perubahan dicatat di `CHANGELOG.md` dengan format: versi, tanggal, file yang diubah, akar masalah (jika perbaikan), dan solusi.
- Catat prompt yang dipakai di `PROMPT_LOG.md`.

## Definisi selesai
- Semua kriteria AC-01 sampai AC-12 terpenuhi dan dicentang di `README.md`.
- Tidak ada error di console.
- Sudah dicek pada lebar 360px dan 1280px.
