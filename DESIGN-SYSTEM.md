# DESIGN-SYSTEM – LangkahKu

Design system untuk menjaga tampilan konsisten di semua layar.

## 1. Warna

| Token | Hex | Dipakai untuk |
|-------|-----|---------------|
| `primary` | `#0F766E` (teal-700) | Tombol utama, angka utama, tab aktif |
| `primary-soft` | `#CCFBF1` (teal-100) | Latar sorotan, progres |
| `phone` | `#0369A1` (sky-700) | Semua yang berasal dari **HP** |
| `phone-soft` | `#E0F2FE` (sky-100) | Latar chip HP |
| `watch` | `#7C3AED` (violet-600) | Semua yang berasal dari **jam** |
| `watch-soft` | `#EDE9FE` (violet-100) | Latar chip jam |
| `warn` | `#B45309` (amber-700) | Teks peringatan selisih |
| `warn-soft` | `#FEF3C7` (amber-100) | Latar kartu peringatan |
| `danger` | `#B91C1C` | Error sinkronisasi |
| `ink` | `#0F172A` (slate-900) | Teks utama |
| `muted` | `#64748B` (slate-500) | Teks sekunder |
| `surface` | `#FFFFFF` | Kartu |
| `bg` | `#F1F5F9` (slate-100) | Latar halaman |

**Aturan:** warna HP dan jam **selalu konsisten** di semua layar (chip, batang grafik, legenda, ikon). Jangan memakai warna lain untuk menunjukkan sumber.

## 2. Tipografi

- Font: `Inter`, fallback `system-ui, sans-serif`.
- Angka utama: 48px, weight 800, `tabular-nums`.
- Judul layar: 20px, weight 700.
- Judul kartu: 16px, weight 600.
- Teks isi: 14–16px, weight 400, line-height 1.5.
- Label kecil: 12px, weight 500, `muted`.
- Angka memakai format Indonesia: `2.650`, `1,88 km`.

## 3. Spasi, Radius, Bayangan

- Skala spasi: 4, 8, 12, 16, 20, 24 px. Padding kartu 20px; jarak antarkartu 16px.
- Radius: kartu 16px, tombol 12px, chip 999px.
- Bayangan kartu: `0 1px 2px rgb(15 23 42 / .06)`.
- Lebar konten maksimal 480px (mobile-first), rata tengah di layar besar.

## 4. Ikon

Ikon SVG garis sederhana (stroke 2px) atau emoji yang konsisten:
- HP: 📱 · Jam: ⌚ · Sinkron: ↻ · Peringatan: ⚠ · Bagikan: ↗ · Info: ⓘ

## 5. Komponen

| Komponen | Deskripsi |
|----------|-----------|
| **AppHeader** | Judul layar + tombol sinkron (ikon ↻) di kanan. Di layar non-tab ada tombol kembali (←). |
| **BottomNav** | 4 tab: Beranda, Sumber, Jam, Riwayat. Ikon + label, tab aktif berwarna `primary`. Tinggi 64px, menempel di bawah. |
| **Card** | Latar `surface`, radius 16, padding 20, bayangan kartu. |
| **StatNumber** | Angka utama besar + satuan + `SourceLabel`. |
| **SourceChip** | Pil berisi ikon + nama sumber + angka; warna `phone`/`watch`. |
| **SourceLabel** | Teks kecil “dari HP” / “dari jam” berwarna sumbernya. |
| **WarnCard** | Latar `warn-soft`, ikon ⚠, teks `warn`, satu tombol tindakan. |
| **CompareBar** | Dua batang horizontal (HP & jam) dengan angka di ujungnya; batang sumber utama diberi lencana “Dipakai”. |
| **ProgressRing** | Cincin progres target berwarna `primary`. |
| **Button** | Primary (latar `primary`, teks putih), Secondary (garis `primary`), tinggi min 44px. |
| **Sheet** | Panel dari bawah untuk ubah target. |
| **Toast** | Pesan singkat di bawah, 2,5 detik, `aria-live="polite"`. |
| **StepList** | Daftar langkah proses sinkron dengan status: menunggu / berjalan / selesai / gagal. |
| **WatchFace** | Lingkaran gelap 160px yang meniru layar jam. |
