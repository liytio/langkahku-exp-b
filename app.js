// LangkahKu – Eksperimen B (dibangun dari PRD + UX-SPEC + DESIGN-SYSTEM + INTERACTION-SPEC + ACCEPTANCE-CRITERIA + AGENTS)
// Semua data adalah simulasi (PRD §7).

/* ---------- Data & aturan (UX-SPEC §5) ---------- */
const STRIDE_M = 0.71;
const KCAL_PER_STEP = 0.033;

const DAY_NAMES = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const SEED = [ // 6 hari lalu → hari ini
  { phone: 4136, watch: 1776 },
  { phone: 1365, watch: 1617 },
  { phone: 5343, watch: 4785 },
  { phone: 862, watch: 517 },
  { phone: 929, watch: 754 },
  { phone: 419, watch: 285 },
  { phone: 2650, watch: 1980 },
];
const days = SEED.map((d, i) => {
  const date = new Date();
  date.setDate(date.getDate() - (SEED.length - 1 - i));
  return { ...d, date };
});

// Satu-satunya fungsi untuk angka utama, sumber, dan selisih (AGENTS.md)
function summarize(d) {
  const total = Math.max(d.phone, d.watch);
  const source = d.phone >= d.watch ? 'phone' : 'watch';
  const watchGap = total - d.watch;
  return { total, source, watchGap, phone: d.phone, watch: d.watch };
}

const state = {
  target: 5000,
  lastSync: new Date(Date.now() - 15 * 60 * 1000),
  sync: { status: 'idle', step: 0, result: null },
  onboardStep: 0,
  onboarded: false,
};

const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* abaikan */ } },
};
// Disalin ke memori agar onboarding tetap selesai walau localStorage diblokir
state.onboarded = store.get('langkahku-onboarded') === '1';
const savedTarget = parseInt(store.get('langkahku-target'), 10);
if (savedTarget >= 1000 && savedTarget <= 50000) state.target = savedTarget;

/* ---------- Util ---------- */
const $ = (id) => document.getElementById(id);
const fmt = (n) => n.toLocaleString('id-ID');
const km = (steps) => ((steps * STRIDE_M) / 1000).toFixed(2).replace('.', ',');
const kcal = (steps) => fmt(Math.round(steps * KCAL_PER_STEP));
const hhmm = (d) => d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace(':', '.');
const longDate = (d) => d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' });
const today = () => days[days.length - 1];

function toast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.style.opacity = '1';
  clearTimeout(toast.t);
  toast.t = setTimeout(() => (el.style.opacity = '0'), 2500);
}

/* ---------- Ikon garis SVG, stroke 2px (DESIGN-SYSTEM §4) ---------- */
const ICONS = {
  phone: '<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/>',
  watch: '<circle cx="12" cy="12" r="6"/><path d="M12 10v2l1.5 1.5"/><path d="m16.1 7.7-.8-4.1a2 2 0 0 0-2-1.6h-2.6a2 2 0 0 0-2 1.6l-.8 4.1"/><path d="m7.9 16.3.8 4.1a2 2 0 0 0 2 1.6h2.6a2 2 0 0 0 2-1.6l.8-4.1"/>',
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/>',
  sources: '<path d="M8 3 4 7l4 4"/><path d="M4 7h16"/><path d="m16 21 4-4-4-4"/><path d="M20 17H4"/>',
  chart: '<path d="M3 3v18h18"/><path d="M8 16v-5"/><path d="M13 16V7"/><path d="M18 16v-3"/>',
  sync: '<path d="M21 12a9 9 0 0 0-15.5-6.3L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 15.5 6.3L21 16"/><path d="M21 21v-5h-5"/>',
  share: '<path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7"/><path d="m16 6-4-4-4 4"/><path d="M12 2v13"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  back: '<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>',
  arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1.1-2.1-.2-4 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  pencil: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  foot: '<path d="M4 16v-2.4C4 11.5 3 10.5 3 8c0-2.7 1.5-6 4.5-6C9.4 2 10 3.8 10 5.5c0 3.1-2 5.7-2 8.7V16a2 2 0 1 1-4 0Z"/><path d="M20 20v-2.4c0-2.1 1-3.1 1-5.6 0-2.7-1.5-6-4.5-6-1.9 0-2.5 1.8-2.5 3.5 0 3.1 2 5.7 2 8.7V20a2 2 0 1 0 4 0Z"/>',
};
const Icon = (name, cls = 'w-5 h-5') =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${cls} shrink-0" aria-hidden="true">${ICONS[name]}</svg>`;

const SRC = {
  phone: { name: 'HP', label: 'HP', icon: 'phone', text: 'text-phone', bg: 'bg-phone', soft: 'bg-phone-soft' },
  watch: { name: 'jam', label: 'Jam', icon: 'watch', text: 'text-watch', bg: 'bg-watch', soft: 'bg-watch-soft' },
};

/* ---------- Komponen (DESIGN-SYSTEM §5) ---------- */
const Card = (inner, cls = '') => `<section class="bg-white rounded-card shadow-card p-5 fade-in ${cls}">${inner}</section>`;
const CardTitle = (t, extra = '') => `<div class="flex items-center justify-between gap-2 mb-3"><h2 class="text-base font-semibold">${t}</h2>${extra}</div>`;
const SourceLabel = (src) => `<span class="${SRC[src].text} font-semibold">dari ${SRC[src].name}</span>`;
const SourceChip = (src, n) => `<span class="inline-flex items-center gap-1.5 ${SRC[src].soft} ${SRC[src].text} rounded-full pl-2.5 pr-3 py-1.5 text-sm font-semibold">
  ${Icon(SRC[src].icon, 'w-4 h-4')}${SRC[src].label} <span class="tabular-nums">${fmt(n)}</span></span>`;
const IconBubble = (name, tone, size = 'w-11 h-11', icon = 'w-5 h-5') =>
  `<span class="${size} shrink-0 rounded-full flex items-center justify-center ${tone}">${Icon(name, icon)}</span>`;
const Button = (label, attrs = '', variant = 'primary', icon = '') => {
  const v = variant === 'primary'
    ? 'bg-primary text-white hover:bg-primary/90'
    : 'border-2 border-primary text-primary hover:bg-primary-soft';
  return `<button ${attrs} class="min-h-[48px] w-full rounded-btn font-semibold px-4 inline-flex items-center justify-center gap-2 transition-colors ${v}">${icon ? Icon(icon) : ''}${label}</button>`;
};
const LinkButton = (href, label, icon) =>
  `<a href="${href}" class="fade-in flex items-center justify-center gap-2 min-h-[48px] rounded-btn bg-primary text-white font-semibold hover:bg-primary/90 transition-colors">${Icon(icon)}${label}</a>`;

// Bar komposisi: bagian yang tampil di jam + tambahan dari HP (warna sesuai sumber)
function CompositionBar(s, cls = 'h-2.5') {
  const watchPct = s.total ? (s.watch / s.total) * 100 : 0;
  const label = s.watchGap > 0
    ? `${fmt(s.watch)} langkah tampil di jam, ${fmt(s.watchGap)} tambahan dari HP`
    : 'Semua langkah sudah tampil di jam';
  return `<div class="flex ${cls} rounded-full overflow-hidden bg-bg" role="img" aria-label="${label}">
    <div class="bg-watch" style="width:${Math.min(100, watchPct)}%"></div>
    <div class="bg-phone/40 flex-1"></div>
  </div>`;
}

function ProgressRing(pct) {
  const r = 38, c = 2 * Math.PI * r, off = c * (1 - Math.min(pct, 100) / 100);
  return `<svg width="92" height="92" viewBox="0 0 92 92" role="img" aria-label="${Math.round(pct)}% dari target harian" class="shrink-0">
    <circle cx="46" cy="46" r="${r}" stroke="#CCFBF1" stroke-width="9" fill="none"/>
    <circle class="ring-progress" cx="46" cy="46" r="${r}" stroke="#0F766E" stroke-width="9" fill="none" stroke-linecap="round"
      stroke-dasharray="${c}" stroke-dashoffset="${off}" transform="rotate(-90 46 46)"/>
    <text x="46" y="45" text-anchor="middle" font-size="18" font-weight="800" fill="#0F172A">${Math.round(pct)}%</text>
    <text x="46" y="60" text-anchor="middle" font-size="10" font-weight="500" fill="#64748B">target</text>
  </svg>`;
}

// Tiruan layar smartwatch: tali, bezel, mahkota, jam, angka
const WatchFace = (main, sub = '') => `<div class="relative flex flex-col items-center" aria-hidden="true">
  <div class="w-14 h-3 rounded-t-lg bg-ink/80"></div>
  <div class="relative w-[118px] h-[118px] rounded-full bg-ink ring-[5px] ring-ink/60 shadow-lg flex flex-col items-center justify-center text-white">
    <span class="absolute -right-[11px] top-1/2 -translate-y-1/2 w-1.5 h-5 rounded-r bg-ink/60"></span>
    <span class="text-[10px] text-white/60 tabular-nums">${hhmm(new Date())}</span>
    <span class="text-[26px] leading-none mt-1 font-extrabold tabular-nums">${fmt(main)}</span>
    <span class="text-[10px] text-white/60 mt-0.5">langkah</span>
    ${sub}
  </div>
  <div class="w-14 h-3 rounded-b-lg bg-ink/80"></div>
</div>`;

const UpdatedLine = (prefix) => `<p class="text-sm text-ink/70 -mt-1 flex items-center gap-1.5">${prefix} · Diperbarui ${hhmm(state.lastSync)}</p>`;

/* ---------- Header & nav ---------- */
const TABS = [
  { route: '/', label: 'Beranda', icon: 'home' },
  { route: '/sumber', label: 'Sumber', icon: 'sources' },
  { route: '/jam', label: 'Jam', icon: 'watch' },
  { route: '/riwayat', label: 'Riwayat', icon: 'chart' },
];

function renderHeader(title, { back = false, sync = true, brand = false } = {}) {
  $('appHeader').innerHTML = `
    ${back ? `<button onclick="goBack()" class="w-11 h-11 -ml-2 rounded-btn hover:bg-white flex items-center justify-center" aria-label="Kembali">${Icon('back')}</button>` : ''}
    ${brand ? `<span class="w-9 h-9 rounded-btn bg-primary text-white flex items-center justify-center" aria-hidden="true">${Icon('foot', 'w-5 h-5')}</span>` : ''}
    <h1 id="screenTitle" tabindex="-1" class="text-xl font-bold flex-1 outline-none">${title}</h1>
    ${sync ? `<a href="#/sinkron" class="w-11 h-11 rounded-btn bg-white shadow-card flex items-center justify-center text-primary hover:bg-primary-soft transition-colors" aria-label="Sinkronkan data">${Icon('sync')}</a>` : ''}`;
}

function renderNav(route) {
  const nav = $('bottomNav');
  const show = TABS.some((t) => t.route === route);
  nav.classList.toggle('hidden', !show);
  nav.firstElementChild.innerHTML = TABS.map((t) => {
    const active = t.route === route;
    return `<a href="#${t.route}" class="flex flex-col items-center justify-center gap-1 text-xs font-semibold ${active ? 'text-primary' : 'text-muted hover:text-ink'}"
      ${active ? 'aria-current="page"' : ''}>
      <span class="w-14 h-7 rounded-full flex items-center justify-center transition-colors ${active ? 'bg-primary-soft' : ''}">${Icon(t.icon)}</span>${t.label}</a>`;
  }).join('');
}

/* ---------- Layar ---------- */

// S1 Beranda
function screenHome() {
  const s = summarize(today());
  const pct = (s.total / state.target) * 100;
  renderHeader('LangkahKu', { brand: true });
  const warn = s.watchGap > 0
    ? Card(`<div class="flex gap-3">
        ${IconBubble('alert', 'bg-white text-warn', 'w-10 h-10')}
        <div class="flex-1 space-y-3">
          <p class="text-warn text-[15px] leading-relaxed">Jam kamu baru menampilkan <b class="tabular-nums">${fmt(s.watch)}</b> langkah. <b class="tabular-nums">${fmt(s.watchGap)}</b> langkah dari HP belum tampil di jam.</p>
          <a href="#/sumber" class="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-btn bg-white border border-warn/30 text-warn font-semibold hover:border-warn transition-colors">Kenapa beda? ${Icon('arrow', 'w-4 h-4')}</a>
        </div></div>`, '!bg-warn-soft')
    : Card(`<p class="flex items-center gap-2 text-primary font-semibold">${Icon('check')}Angka di jam dan aplikasi sudah sama ✓</p>`, '!bg-primary-soft');

  return `
    ${UpdatedLine(longDate(new Date()))}
    ${Card(`
      <p class="text-xs font-medium text-muted uppercase tracking-wide">Total hari ini</p>
      <div class="flex items-end gap-2 mt-1">
        <span class="text-5xl font-extrabold tabular-nums text-primary tracking-tight">${fmt(s.total)}</span>
        <span class="text-muted mb-1.5">langkah</span>
      </div>
      <p class="text-sm mt-1">Angka utama ${SourceLabel(s.source)}</p>
      <div class="mt-4">${CompositionBar(s)}</div>
      <div class="flex flex-wrap gap-2 mt-3">${SourceChip('phone', s.phone)}${SourceChip('watch', s.watch)}</div>`)}
    ${warn}
    ${Card(`
      <div class="flex items-center gap-4">
        ${ProgressRing(pct)}
        <div class="flex-1 min-w-0">
          <p class="text-sm text-muted">Target harian</p>
          <p class="text-lg font-bold tabular-nums">${fmt(state.target)} langkah</p>
          <button onclick="openSheet()" class="mt-1 -ml-1 px-1 min-h-[44px] inline-flex items-center gap-1.5 text-primary font-semibold rounded-btn hover:bg-primary-soft">${Icon('pencil', 'w-4 h-4')}Ubah target</button>
        </div>
      </div>
      <div class="grid grid-cols-2 gap-3 mt-4">
        <div class="bg-bg rounded-btn p-3 flex items-center gap-3">${IconBubble('pin', 'bg-white text-primary', 'w-9 h-9', 'w-4 h-4')}
          <div><p class="text-xs text-ink/70">Jarak</p><p class="font-bold tabular-nums">${km(s.total)} km</p></div></div>
        <div class="bg-bg rounded-btn p-3 flex items-center gap-3">${IconBubble('flame', 'bg-white text-primary', 'w-9 h-9', 'w-4 h-4')}
          <div><p class="text-xs text-ink/70">Kalori</p><p class="font-bold tabular-nums">${kcal(s.total)} kkal</p></div></div>
      </div>`)}
    ${LinkButton('#/bagikan', 'Bagikan langkah hari ini', 'share')}`;
}

// S2 Sumber Data
function screenSources() {
  const s = summarize(today());
  renderHeader('Sumber Data');
  const max = Math.max(s.phone, s.watch);
  const bar = (src, n) => `
    <div>
      <div class="flex items-center justify-between text-sm mb-1.5">
        <span class="inline-flex items-center gap-2 font-semibold ${SRC[src].text}">${IconBubble(SRC[src].icon, `${SRC[src].soft} ${SRC[src].text}`, 'w-8 h-8', 'w-4 h-4')}${SRC[src].label}</span>
        <span class="flex items-center gap-2">
          ${s.source === src ? `<span class="inline-flex items-center gap-1 text-[11px] font-semibold bg-primary text-white rounded-full pl-1.5 pr-2 py-0.5">${Icon('check', 'w-3 h-3')}Dipakai</span>` : ''}
          <span class="font-bold tabular-nums text-base">${fmt(n)}</span></span>
      </div>
      <div class="h-3 bg-bg rounded-full overflow-hidden"><div class="h-full ${SRC[src].bg} rounded-full" style="width:${(n / max) * 100}%"></div></div>
    </div>`;
  const steps = [
    { t: 'Saat jam dilepas, HP di sakumu tetap menghitung langkah.', icon: 'phone', tone: 'bg-phone-soft text-phone' },
    { t: 'Jam hanya menampilkan langkah yang dihitungnya sendiri, jadi angkanya bisa lebih kecil.', icon: 'watch', tone: 'bg-watch-soft text-watch' },
    { t: 'LangkahKu memakai hitungan tertinggi dari kedua perangkat sebagai angka utama.', icon: 'check', tone: 'bg-primary-soft text-primary' },
  ];
  return `
    ${UpdatedLine('Hari ini')}
    ${Card(`${CardTitle('Perbandingan hari ini')}<div class="space-y-4">${bar('phone', s.phone)}${bar('watch', s.watch)}</div>
      <div class="mt-4 pt-4 border-t border-ink/10 text-sm flex flex-wrap items-center gap-x-1.5 gap-y-1">
        <span>Angka utama:</span><b class="tabular-nums text-primary">${fmt(s.total)}</b> ${SourceLabel(s.source)}
        ${s.watchGap > 0 ? `<span class="text-muted">·</span><span>selisih dengan jam <b class="text-warn tabular-nums">${fmt(s.watchGap)}</b></span>` : ''}
      </div>`)}
    ${Card(`${CardTitle('Kenapa angkanya bisa beda?')}
      <ol class="relative space-y-4">
        <span class="absolute left-[17px] top-8 bottom-12 w-0.5 bg-ink/10" aria-hidden="true"></span>
        ${steps.map((x, i) => `<li class="relative flex gap-3">
          <span class="relative">${IconBubble(x.icon, `${x.tone} ring-4 ring-white`, 'w-9 h-9', 'w-4 h-4')}</span>
          <span class="text-[15px] leading-relaxed pt-1.5"><span class="sr-only">Langkah ${i + 1}: </span>${x.t}</span></li>`).join('')}
      </ol>
      <a href="#/kenalan" class="inline-flex items-center gap-2 mt-3 min-h-[44px] text-primary font-semibold">${Icon('info')}Cara kerja angka langkah</a>`)}
    ${LinkButton('#/sinkron', 'Sinkronkan sekarang', 'sync')}`;
}

// S3 Pratinjau Jam
function screenWatch() {
  const s = summarize(today());
  renderHeader('Pratinjau Jam');
  const sub = s.watchGap > 0
    ? `<span class="mt-1 inline-flex items-center gap-0.5 rounded-full bg-phone/40 px-1.5 py-0.5 text-[10px] font-semibold text-phone-soft">${Icon('phone', 'w-2.5 h-2.5')}+${fmt(s.watchGap)} dari HP</span>`
    : `<span class="mt-1 inline-flex items-center gap-0.5 text-[10px] font-semibold text-primary-soft">${Icon('check', 'w-2.5 h-2.5')}lengkap</span>`;
  return `
    <p class="text-sm text-ink/70 -mt-1">Bandingkan apa yang kamu lihat di jam sekarang dengan tampilan yang diusulkan.</p>
    <div class="grid grid-cols-2 gap-3">
      ${Card(`<p class="text-xs font-semibold text-muted uppercase tracking-wide mb-3">Sekarang</p>
        <div class="flex justify-center">${WatchFace(s.watch)}</div>
        <p class="text-xs text-muted mt-3 text-center">Hanya hitungan jam</p>
        <p class="sr-only">Jam sekarang menampilkan ${fmt(s.watch)} langkah.</p>`, '!p-3')}
      ${Card(`<p class="text-xs font-semibold text-primary uppercase tracking-wide mb-3 flex items-center gap-1">Usulan ${Icon('check', 'w-3.5 h-3.5')}</p>
        <div class="flex justify-center">${WatchFace(s.total, sub)}</div>
        <p class="text-xs text-muted mt-3 text-center">Angka utama + penanda HP</p>
        <p class="sr-only">Jam usulan menampilkan ${fmt(s.total)} langkah${s.watchGap > 0 ? `, dengan penanda +${fmt(s.watchGap)} dari HP` : ''}.</p>`, '!p-3 ring-2 ring-primary')}
    </div>
    ${Card(`${CardTitle('Kenapa usulan lebih jelas?')}
      <ul class="space-y-3 text-[15px] leading-relaxed">
        <li class="flex gap-3">${IconBubble('eye', 'bg-primary-soft text-primary', 'w-8 h-8', 'w-4 h-4')}<span class="pt-1">Sekali lirik, kamu langsung tahu total langkah yang sebenarnya.</span></li>
        <li class="flex gap-3">${IconBubble('phone', 'bg-phone-soft text-phone', 'w-8 h-8', 'w-4 h-4')}<span class="pt-1">Penanda <span class="text-phone font-semibold">+${fmt(s.watchGap)} dari HP</span> memberi tahu ada langkah yang direkam HP saat jam dilepas.</span></li>
        <li class="flex gap-3">${IconBubble('watch', 'bg-watch-soft text-watch', 'w-8 h-8', 'w-4 h-4')}<span class="pt-1">Tidak perlu membuka aplikasi untuk memastikan angkanya.</span></li>
      </ul>`)}`;
}

// S4 Sinkronisasi
const SYNC_STEPS = ['Mengambil data jam…', 'Mengambil data HP…', 'Menghitung angka utama…'];
function screenSync() {
  renderHeader('Sinkronisasi', { back: true, sync: false });
  const sy = state.sync;
  const icon = (i) => {
    if (sy.status === 'error' && i === sy.step) return IconBubble('x', 'bg-danger text-white', 'w-7 h-7', 'w-4 h-4');
    if (sy.status === 'done' || i < sy.step) return IconBubble('check', 'bg-primary text-white', 'w-7 h-7', 'w-4 h-4');
    if (sy.status === 'running' && i === sy.step) return `<span class="w-7 h-7 rounded-full bg-primary-soft text-primary flex items-center justify-center"><span class="spin flex">${Icon('sync', 'w-4 h-4')}</span></span>`;
    return '<span class="w-7 h-7 rounded-full border-2 border-ink/15"></span>';
  };
  const devices = (active) => `<div class="flex items-center justify-center gap-3 py-2" aria-hidden="true">
      ${IconBubble('watch', 'bg-watch-soft text-watch', 'w-14 h-14', 'w-7 h-7')}
      <span class="w-10 h-0.5 dash-line text-ink/20"></span>
      <span class="w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center shadow-card"><span class="${active ? 'spin' : ''} flex">${Icon('sync', 'w-6 h-6')}</span></span>
      <span class="w-10 h-0.5 dash-line text-ink/20"></span>
      ${IconBubble('phone', 'bg-phone-soft text-phone', 'w-14 h-14', 'w-7 h-7')}
    </div>`;
  let body = '';
  if (sy.status === 'idle') {
    body = Card(`${devices(false)}
      <div class="text-center mt-3">
        <p class="text-sm text-muted">Terakhir diperbarui</p>
        <p class="text-3xl font-extrabold tabular-nums">${hhmm(state.lastSync)}</p>
        <p class="text-sm text-muted mt-2 max-w-[280px] mx-auto">Sinkronisasi mengambil data terbaru dari jam dan HP, lalu menghitung ulang angka utama.</p>
      </div>
      <div class="mt-5">${Button('Sinkronkan sekarang', 'onclick="startSync()"', 'primary', 'sync')}</div>`);
  } else {
    body = Card(`${devices(sy.status === 'running')}
      <ul class="space-y-3 mt-4">${SYNC_STEPS.map((t, i) => `<li class="flex items-center gap-3 text-[15px] ${sy.status === 'running' && i > sy.step ? 'text-muted' : ''}">${icon(i)}${t}</li>`).join('')}</ul>`);
    if (sy.status === 'done') {
      const r = sy.result;
      body += Card(`<div aria-live="polite">
          <p class="flex items-center gap-2 font-semibold text-primary">${Icon('check')}Sinkronisasi selesai pukul ${hhmm(state.lastSync)}</p>
          <p class="mt-2 text-[15px] leading-relaxed"><span class="text-watch font-semibold">+${fmt(r.dWatch)} dari jam</span>, <span class="text-phone font-semibold">+${fmt(r.dPhone)} dari HP</span>. Angka utama sekarang <b class="tabular-nums">${fmt(r.after.total)}</b> (${r.after.source === 'phone' ? 'HP' : 'jam'}).</p>
        </div>
        <div class="mt-4">${Button('Kembali ke Beranda', 'onclick="finishSync()"')}</div>`, '!bg-primary-soft');
    } else if (sy.status === 'error') {
      body += Card(`<div aria-live="polite">
          <p class="flex items-center gap-2 font-semibold text-danger">${Icon('alert')}Tidak bisa sinkron karena tidak ada internet.</p>
          <p class="text-sm text-muted mt-1">Data terakhir (${hhmm(state.lastSync)}) tetap ditampilkan.</p>
        </div>
        <div class="mt-4">${Button('Coba lagi', 'onclick="startSync()"', 'primary', 'sync')}</div>`);
    }
  }
  return body;
}

window.startSync = () => {
  state.sync = { status: 'running', step: 0, result: null };
  route();
  const before = summarize(today());
  const tick = (i) => {
    if (i === 1 && !navigator.onLine) {
      state.sync = { status: 'error', step: 1, result: null };
      return route();
    }
    if (i >= SYNC_STEPS.length) {
      const dWatch = 20 + Math.floor(Math.random() * 60);
      const dPhone = 10 + Math.floor(Math.random() * 50);
      today().watch += dWatch;
      today().phone += dPhone;
      state.lastSync = new Date();
      state.sync = { status: 'done', step: 3, result: { dWatch, dPhone, before, after: summarize(today()) } };
      return route();
    }
    state.sync.step = i;
    route();
    setTimeout(() => tick(i + 1), i === 2 ? 400 : 800);
  };
  tick(0);
};
window.finishSync = () => { state.sync = { status: 'idle', step: 0, result: null }; location.hash = '#/'; };

// S5 Riwayat
function screenHistory() {
  renderHeader('Riwayat 7 Hari');
  const rows = days.map((d) => ({ d, s: summarize(d) }));
  const max = Math.max(...rows.map((r) => r.s.total), state.target) * 1.08;
  const targetPct = (state.target / max) * 100;
  const bars = rows.map(({ s }, i) => {
    const isToday = i === rows.length - 1;
    const hTotal = Math.max(3, (s.total / max) * 100);
    const watchShare = (s.watch / s.total) * 100;
    return `<div class="flex-1 h-full flex items-end">
      <div class="grow-bar w-full rounded-t-md overflow-hidden flex flex-col-reverse ${isToday ? 'shadow-[0_0_0_2px_#fff,0_0_0_4px_#0F766E]' : ''}" style="height:${hTotal}%;animation-delay:${i * 40}ms">
        <div class="bg-watch" style="height:${Math.min(100, watchShare)}%"></div>
        <div class="bg-phone/40 flex-1"></div></div></div>`;
  }).join('');
  const labels = rows.map(({ d }, i) => {
    const isToday = i === rows.length - 1;
    return `<span class="flex-1 text-center text-xs ${isToday ? 'font-bold text-primary' : 'text-muted'}">${DAY_NAMES[d.date.getDay()]}</span>`;
  }).join('');
  const list = rows.slice().reverse().map(({ d, s }, i) => `
    <li class="py-3 flex items-center gap-3 ${i ? 'border-t border-ink/10' : ''}">
      <div class="flex-1 min-w-0">
        <p class="font-semibold">${i === 0 ? 'Hari ini' : d.date.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' })}</p>
        <p class="text-xs text-muted flex items-center gap-1 mt-0.5">Utama ${SourceLabel(s.source)} · <span class="text-watch">${Icon('watch', 'w-3.5 h-3.5')}</span> jam ${fmt(s.watch)}</p>
        <div class="mt-2 w-full max-w-[160px]">${CompositionBar(s, 'h-1.5')}</div>
      </div>
      <div class="text-right">
        <p class="font-bold tabular-nums">${fmt(s.total)}</p>
        <p class="text-xs font-medium tabular-nums ${s.watchGap > 0 ? 'text-warn' : 'text-primary'}">${s.watchGap > 0 ? `−${fmt(s.watchGap)} di jam` : 'sama ✓'}</p>
      </div>
    </li>`).join('');
  return `
    ${Card(`${CardTitle('Angka utama per hari')}
      <div class="relative h-44 mt-5 flex items-end gap-2" role="img" aria-label="Grafik angka utama 7 hari terakhir. Rinciannya ada di daftar di bawah.">
        <div class="absolute inset-x-0 border-t-2 border-dashed border-primary/40 pointer-events-none" style="bottom:${targetPct}%">
          <span class="absolute right-0 -top-6 text-[11px] font-semibold text-primary bg-white pl-1 tabular-nums">Target ${fmt(state.target)}</span>
        </div>
        ${bars}
      </div>
      <div class="flex gap-2 mt-2 pt-2 border-t border-ink/10">${labels}</div>
      <div class="flex flex-wrap gap-x-4 gap-y-2 mt-4 text-xs text-ink/80">
        <span class="flex items-center gap-1.5"><span class="w-3 h-3 rounded-sm bg-watch"></span>Tampil di jam</span>
        <span class="flex items-center gap-1.5"><span class="w-3 h-3 rounded-sm bg-phone/40"></span>Tambahan dari HP (tidak tampil di jam)</span>
      </div>`)}
    ${Card(`${CardTitle('Rincian')}<ul class="-mt-2">${list}</ul>`)}`;
}

// S6 Bagikan
function screenShare() {
  const s = summarize(today());
  renderHeader('Bagikan', { back: true, sync: false });
  return `
    <p class="text-sm text-ink/70 -mt-1">Ini yang akan dibagikan:</p>
    <div class="relative overflow-hidden rounded-card p-6 text-white bg-primary shadow-lg fade-in">
      <span class="absolute -right-12 -top-12 w-44 h-44 rounded-full bg-white/10" aria-hidden="true"></span>
      <span class="absolute -right-4 bottom-[-60px] w-32 h-32 rounded-full bg-white/5" aria-hidden="true"></span>
      <div class="relative">
        <p class="text-sm text-white/90">${longDate(new Date())}</p>
        <p class="text-6xl font-extrabold tabular-nums tracking-tight mt-3">${fmt(s.total)}</p>
        <p class="mt-1 flex flex-wrap items-center gap-1.5 text-white/90">langkah · gabungan
          <span class="inline-flex items-center gap-1 rounded-full bg-ink/25 text-white px-2 py-0.5 text-sm font-semibold">${Icon('phone', 'w-3.5 h-3.5')}HP</span> +
          <span class="inline-flex items-center gap-1 rounded-full bg-ink/25 text-white px-2 py-0.5 text-sm font-semibold">${Icon('watch', 'w-3.5 h-3.5')}jam</span></p>
        <p class="mt-6 flex items-center gap-1.5 text-sm font-semibold">${Icon('foot', 'w-4 h-4')}LangkahKu</p>
      </div>
    </div>
    ${Card(`<p class="flex gap-2 text-[15px] font-medium"><span class="text-primary">${Icon('check')}</span>Angka ini sudah termasuk langkah dari HP dan jam.</p>
      <p class="text-sm text-muted mt-2 pl-7">Angka utama ${SourceLabel(s.source)} (${fmt(s.total)}), jam ${fmt(s.watch)}.</p>`)}
    <div class="space-y-3">
      ${Button('Bagikan', 'onclick="doShare()"', 'primary', 'share')}
      ${Button('Salin teks', 'onclick="copyShare()"', 'secondary', 'copy')}
    </div>`;
}
const shareText = () => `Hari ini aku jalan ${fmt(summarize(today()).total)} langkah (gabungan HP + jam) 🚶 – LangkahKu`;
window.copyShare = async () => {
  try { await navigator.clipboard.writeText(shareText()); toast('Teks disalin'); } catch (e) { toast('Gagal menyalin teks'); }
};
window.doShare = async () => {
  if (navigator.share) { try { await navigator.share({ text: shareText() }); } catch (e) { /* dibatalkan */ } }
  else window.copyShare();
};

// S0 Kenalan
const ONBOARD = [
  { art: [['phone', 'bg-phone-soft text-phone'], ['watch', 'bg-watch-soft text-watch']], title: 'HP dan jam sama-sama menghitung', text: 'Smartwatch dan HP di sakumu masing-masing menghitung langkahmu sepanjang hari.' },
  { art: [['watch', 'bg-watch-soft text-watch'], ['moon', 'bg-ink text-white']], title: 'Jam yang dilepas tidak melihat langkah dari HP', text: 'Saat jam dilepas, HP tetap menghitung. Jam hanya menampilkan langkah yang dihitungnya sendiri, jadi angkanya bisa lebih kecil.' },
  { art: [['eye', 'bg-primary-soft text-primary'], ['check', 'bg-primary text-white']], title: 'LangkahKu menunjukkan asal angkamu', text: 'Kami memakai hitungan tertinggi dari kedua perangkat, dan selalu memberi tahu dari mana angka itu berasal.' },
];
function screenOnboard() {
  renderHeader('', { sync: false });
  const i = state.onboardStep, o = ONBOARD[i], last = i === ONBOARD.length - 1;
  return `
    <div class="min-h-[72vh] flex flex-col justify-center">
      ${Card(`<div class="relative mx-auto w-36 h-36 flex items-center justify-center" aria-hidden="true">
          <span class="absolute inset-0 rounded-full bg-bg"></span>
          <span class="relative -mr-3 -mt-6">${IconBubble(o.art[0][0], `${o.art[0][1]} ring-4 ring-white shadow-card`, 'w-16 h-16', 'w-8 h-8')}</span>
          <span class="relative -ml-3 mt-8">${IconBubble(o.art[1][0], `${o.art[1][1]} ring-4 ring-white shadow-card`, 'w-14 h-14', 'w-7 h-7')}</span>
        </div>
        <p class="text-xs font-semibold text-primary text-center uppercase tracking-wide mt-5">Kenalan · ${i + 1} dari ${ONBOARD.length}</p>
        <h2 class="text-xl font-bold text-center mt-2">${o.title}</h2>
        <p class="text-center text-[15px] leading-relaxed text-muted mt-2">${o.text}</p>
        <div class="flex justify-center gap-2 mt-5" aria-hidden="true">${ONBOARD.map((_, j) => `<span class="h-2 rounded-full transition-all ${j === i ? 'w-6 bg-primary' : 'w-2 bg-ink/20'}"></span>`).join('')}</div>`, '!p-6')}
      <div class="mt-5 space-y-2">
        ${Button(last ? 'Mulai' : 'Lanjut', `onclick="onboardNext()"`, 'primary', last ? '' : '')}
        ${last ? '' : `<button onclick="onboardDone()" class="w-full min-h-[44px] text-ink/70 font-semibold hover:text-ink">Lewati</button>`}
      </div>
    </div>`;
}
window.onboardNext = () => { if (state.onboardStep < ONBOARD.length - 1) { state.onboardStep++; route(); } else window.onboardDone(); };
window.onboardDone = () => {
  state.onboarded = true;
  store.set('langkahku-onboarded', '1');
  state.onboardStep = 0;
  // Jika hash sudah '#/', mengisinya lagi tidak memicu hashchange, jadi render manual
  if (location.hash === '#/') route(); else location.hash = '#/';
};

/* ---------- Sheet target (INTERACTION-SPEC §4) ---------- */
function paintQuickTargets() {
  const cur = parseInt($('targetInput').value, 10);
  $('quickTargets').querySelectorAll('button').forEach((b) => {
    const on = Number(b.dataset.v) === cur;
    b.className = `flex-1 min-h-[44px] rounded-btn border-2 font-semibold tabular-nums transition-colors ${on ? 'border-primary bg-primary-soft text-primary' : 'border-ink/10 hover:border-primary'}`;
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
}
window.openSheet = () => {
  $('targetInput').value = state.target;
  $('quickTargets').innerHTML = [5000, 7500, 10000].map((v) => `<button type="button" data-v="${v}">${fmt(v)}</button>`).join('');
  $('quickTargets').querySelectorAll('button').forEach((b) => b.onclick = () => { $('targetInput').value = b.dataset.v; validateTarget(); });
  validateTarget();
  $('sheet').classList.remove('hidden'); $('sheetBackdrop').classList.remove('hidden');
  $('targetInput').focus();
};
const closeSheet = () => { $('sheet').classList.add('hidden'); $('sheetBackdrop').classList.add('hidden'); };
function validateTarget() {
  const v = parseInt($('targetInput').value, 10);
  const ok = v >= 1000 && v <= 50000 && v % 500 === 0;
  $('targetError').classList.toggle('hidden', ok);
  $('targetSave').disabled = !ok;
  paintQuickTargets();
  return ok ? v : null;
}
$('targetInput').addEventListener('input', validateTarget);
$('sheetClose').onclick = closeSheet;
$('sheetBackdrop').onclick = closeSheet;
$('targetSave').onclick = () => {
  const v = validateTarget(); if (!v) return;
  state.target = v; store.set('langkahku-target', String(v));
  closeSheet(); route(); toast(`Target diubah jadi ${fmt(v)} langkah`);
};
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });

/* ---------- Router (INTERACTION-SPEC §1) ---------- */
const ROUTES = {
  '/': screenHome, '/sumber': screenSources, '/jam': screenWatch, '/riwayat': screenHistory,
  '/sinkron': screenSync, '/bagikan': screenShare, '/kenalan': screenOnboard,
};
let lastRoute = null;
function route() {
  let path = location.hash.replace(/^#/, '') || '/';
  if (!state.onboarded && path === '/') path = '/kenalan';
  if (!ROUTES[path]) { location.hash = '#/'; return; }
  if (path !== '/sinkron' && state.sync.status !== 'running') state.sync = { status: 'idle', step: 0, result: null };
  $('screen').innerHTML = ROUTES[path]();
  renderNav(path);
  if (path !== lastRoute) {
    window.scrollTo(0, 0);
    const t = $('screenTitle'); if (t && t.textContent) t.focus({ preventScroll: true });
    lastRoute = path;
  }
}
window.goBack = () => { if (window.history.length > 1) window.history.back(); else location.hash = '#/'; };
window.addEventListener('hashchange', route);
route();
