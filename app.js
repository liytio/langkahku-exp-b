// LangkahKu – Eksperimen B (dibangun dari PRD + UX-SPEC + DESIGN-SYS + INTERACTION + ACCEPTANCE + AGENTS)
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
const SRC = {
  phone: { name: 'HP', icon: '📱', text: 'text-phone', bg: 'bg-phone', soft: 'bg-phone-soft' },
  watch: { name: 'jam', icon: '⌚', text: 'text-watch', bg: 'bg-watch', soft: 'bg-watch-soft' },
};
const today = () => days[days.length - 1];

function toast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.style.opacity = '1';
  clearTimeout(toast.t);
  toast.t = setTimeout(() => (el.style.opacity = '0'), 2500);
}

/* ---------- Komponen (DESIGN-SYS §5) ---------- */
const Card = (inner, cls = '') => `<section class="bg-white rounded-card shadow-card p-5 fade-in ${cls}">${inner}</section>`;
const SourceLabel = (src) => `<span class="${SRC[src].text} font-semibold">dari ${SRC[src].name}</span>`;
const SourceChip = (src, n) => `<span class="inline-flex items-center gap-1.5 ${SRC[src].soft} ${SRC[src].text} rounded-full px-3 py-1.5 text-sm font-semibold">
  <span aria-hidden="true">${SRC[src].icon}</span>${SRC[src].name === 'HP' ? 'HP' : 'Jam'} <span class="tabular-nums">${fmt(n)}</span></span>`;
const Button = (label, attrs = '', variant = 'primary') => {
  const v = variant === 'primary'
    ? 'bg-primary text-white hover:bg-teal-800'
    : 'border-2 border-primary text-primary hover:bg-primary-soft';
  return `<button ${attrs} class="min-h-[44px] w-full rounded-btn font-semibold px-4 ${v}">${label}</button>`;
};
function ProgressRing(pct) {
  const r = 34, c = 2 * Math.PI * r, off = c * (1 - Math.min(pct, 100) / 100);
  return `<svg width="84" height="84" viewBox="0 0 84 84" aria-hidden="true">
    <circle cx="42" cy="42" r="${r}" stroke="#E2E8F0" stroke-width="8" fill="none"/>
    <circle class="ring-progress" cx="42" cy="42" r="${r}" stroke="#0F766E" stroke-width="8" fill="none" stroke-linecap="round"
      stroke-dasharray="${c}" stroke-dashoffset="${off}" transform="rotate(-90 42 42)"/>
    <text x="42" y="47" text-anchor="middle" font-size="16" font-weight="700" fill="#0F172A">${Math.round(pct)}%</text>
  </svg>`;
}
const WatchFace = (main, sub = '') => `<div class="w-40 h-40 rounded-full bg-ink border-[10px] border-slate-700 flex flex-col items-center justify-center text-white">
  <span class="text-[11px] text-slate-400">Langkah</span>
  <span class="text-3xl font-extrabold tabular-nums">${fmt(main)}</span>
  ${sub}
</div>`;

/* ---------- Header & nav ---------- */
const TABS = [
  { route: '/', label: 'Beranda', icon: '⌂' },
  { route: '/sumber', label: 'Sumber', icon: '⇄' },
  { route: '/jam', label: 'Jam', icon: '⌚' },
  { route: '/riwayat', label: 'Riwayat', icon: '▤' },
];

function renderHeader(title, { back = false, sync = true } = {}) {
  $('appHeader').innerHTML = `
    ${back ? `<button onclick="goBack()" class="w-11 h-11 -ml-2 rounded-btn hover:bg-white text-xl" aria-label="Kembali">←</button>` : ''}
    <h1 id="screenTitle" tabindex="-1" class="text-xl font-bold flex-1 outline-none">${title}</h1>
    ${sync ? `<a href="#/sinkron" class="w-11 h-11 rounded-btn bg-white shadow-card flex items-center justify-center text-xl text-primary" aria-label="Sinkronkan data">↻</a>` : ''}`;
}

function renderNav(route) {
  const nav = $('bottomNav');
  const show = TABS.some((t) => t.route === route);
  nav.classList.toggle('hidden', !show);
  nav.firstElementChild.innerHTML = TABS.map((t) => {
    const active = t.route === route;
    return `<a href="#${t.route}" class="flex flex-col items-center justify-center gap-0.5 text-xs font-medium ${active ? 'text-primary' : 'text-muted'}"
      ${active ? 'aria-current="page"' : ''}><span class="text-lg leading-none" aria-hidden="true">${t.icon}</span>${t.label}</a>`;
  }).join('');
}


/* ---------- Layar ---------- */

// S1 Beranda
function screenHome() {
  const s = summarize(today());
  const pct = (s.total / state.target) * 100;
  renderHeader('LangkahKu');
  const warn = s.watchGap > 0
    ? Card(`<div class="flex gap-3">
        <span class="text-xl text-warn" aria-hidden="true">⚠</span>
        <div class="flex-1 space-y-3">
          <p class="text-warn text-[15px] leading-relaxed">Jam kamu baru menampilkan <b class="tabular-nums">${fmt(s.watch)}</b> langkah. <b class="tabular-nums">${fmt(s.watchGap)}</b> langkah dari HP belum tampil di jam.</p>
          <a href="#/sumber" class="inline-flex items-center min-h-[44px] px-4 rounded-btn bg-white border border-amber-300 text-warn font-semibold">Kenapa beda? →</a>
        </div></div>`, '!bg-warn-soft')
    : Card(`<p class="text-primary font-semibold">Angka di jam dan aplikasi sudah sama ✓</p>`, '!bg-primary-soft');

  return `
    <p class="text-sm text-muted -mt-1">${longDate(new Date())} · Diperbarui ${hhmm(state.lastSync)}</p>
    ${Card(`
      <p class="text-xs font-medium text-muted uppercase tracking-wide">Total hari ini</p>
      <div class="flex items-end gap-2 mt-1">
        <span class="text-5xl font-extrabold tabular-nums text-primary">${fmt(s.total)}</span>
        <span class="text-muted mb-1.5">langkah</span>
      </div>
      <p class="text-sm mt-1">Angka utama ${SourceLabel(s.source)}</p>
      <div class="flex flex-wrap gap-2 mt-4">${SourceChip('phone', s.phone)}${SourceChip('watch', s.watch)}</div>`)}
    ${warn}
    ${Card(`
      <div class="flex items-center gap-4">
        ${ProgressRing(pct)}
        <div class="flex-1">
          <p class="text-sm text-muted">Target harian</p>
          <p class="text-lg font-bold tabular-nums">${fmt(state.target)} langkah</p>
          <button onclick="openSheet()" class="mt-1 min-h-[44px] text-primary font-semibold">Ubah target</button>
        </div>
      </div>
      <div class="grid grid-cols-2 gap-3 mt-4">
        <div class="bg-bg rounded-btn p-3"><p class="text-xs text-muted">Jarak</p><p class="font-bold tabular-nums">${km(s.total)} km</p></div>
        <div class="bg-bg rounded-btn p-3"><p class="text-xs text-muted">Kalori</p><p class="font-bold tabular-nums">${kcal(s.total)} kkal</p></div>
      </div>`)}
    <a href="#/bagikan" class="flex items-center justify-center gap-2 min-h-[48px] rounded-btn bg-primary text-white font-semibold">↗ Bagikan langkah hari ini</a>`;
}

// S2 Sumber Data
function screenSources() {
  const s = summarize(today());
  renderHeader('Sumber Data');
  const max = Math.max(s.phone, s.watch);
  const bar = (src, n) => `
    <div>
      <div class="flex items-center justify-between text-sm mb-1">
        <span class="font-semibold ${SRC[src].text}">${SRC[src].icon} ${src === 'phone' ? 'HP' : 'Jam'}</span>
        <span class="flex items-center gap-2">
          ${s.source === src ? `<span class="text-[11px] font-semibold bg-primary text-white rounded-full px-2 py-0.5">Dipakai</span>` : ''}
          <span class="font-bold tabular-nums">${fmt(n)}</span></span>
      </div>
      <div class="h-4 bg-bg rounded-full overflow-hidden"><div class="h-full ${SRC[src].bg} rounded-full" style="width:${(n / max) * 100}%"></div></div>
    </div>`;
  const steps = [
    'Saat jam dilepas, HP di sakumu tetap menghitung langkah.',
    'Jam hanya menampilkan langkah yang dihitungnya sendiri, jadi angkanya bisa lebih kecil.',
    'LangkahKu memakai hitungan tertinggi dari kedua perangkat sebagai angka utama.',
  ];
  return `
    <p class="text-sm text-muted -mt-1">Hari ini · Diperbarui ${hhmm(state.lastSync)}</p>
    ${Card(`<h2 class="font-semibold mb-4">Perbandingan hari ini</h2><div class="space-y-4">${bar('phone', s.phone)}${bar('watch', s.watch)}</div>
      <p class="text-sm mt-4">Angka utama: <b class="tabular-nums text-primary">${fmt(s.total)}</b> ${SourceLabel(s.source)}${s.watchGap > 0 ? ` · selisih dengan jam <b class="text-warn tabular-nums">${fmt(s.watchGap)}</b>` : ''}</p>`)}
    ${Card(`<h2 class="font-semibold mb-3">Kenapa angkanya bisa beda?</h2>
      <ol class="space-y-3">${steps.map((t, i) => `<li class="flex gap-3"><span class="w-7 h-7 shrink-0 rounded-full bg-primary-soft text-primary font-bold flex items-center justify-center text-sm">${i + 1}</span><span class="text-[15px] leading-relaxed">${t}</span></li>`).join('')}</ol>
      <a href="#/kenalan" class="inline-block mt-4 min-h-[44px] leading-[44px] text-primary font-semibold">ⓘ Cara kerja angka langkah</a>`)}
    <a href="#/sinkron" class="flex items-center justify-center min-h-[48px] rounded-btn bg-primary text-white font-semibold">↻ Sinkronkan sekarang</a>`;
}

// S3 Pratinjau Jam
function screenWatch() {
  const s = summarize(today());
  renderHeader('Pratinjau Jam');
  const sub = s.watchGap > 0 ? `<span class="mt-1 text-[10px] leading-tight text-sky-300 text-center">📱 +${fmt(s.watchGap)}<br>dari HP</span>` : `<span class="mt-1 text-[11px] text-emerald-300">✓ lengkap</span>`;
  return `
    <p class="text-sm text-muted -mt-1">Bandingkan apa yang kamu lihat di jam sekarang dengan tampilan yang diusulkan.</p>
    <div class="grid grid-cols-2 gap-3">
      ${Card(`<p class="text-xs font-semibold text-muted uppercase mb-3">Sekarang</p><div class="flex justify-center scale-[.85] origin-top">${WatchFace(s.watch)}</div>
        <p class="text-xs text-muted mt-1 text-center">Hanya hitungan jam</p>`, '!p-3')}
      ${Card(`<p class="text-xs font-semibold text-primary uppercase mb-3">Usulan</p><div class="flex justify-center scale-[.85] origin-top">${WatchFace(s.total, sub)}</div>
        <p class="text-xs text-muted mt-1 text-center">Angka utama + penanda HP</p>`, '!p-3 ring-2 ring-primary')}
    </div>
    ${Card(`<h2 class="font-semibold mb-2">Kenapa usulan lebih jelas?</h2>
      <ul class="space-y-2 text-[15px] leading-relaxed list-disc pl-5">
        <li>Sekali lirik, kamu langsung tahu total langkah yang sebenarnya.</li>
        <li>Penanda <span class="text-phone font-semibold">📱 +${fmt(s.watchGap)} dari HP</span> memberi tahu ada langkah yang direkam HP saat jam dilepas.</li>
        <li>Tidak perlu membuka aplikasi untuk memastikan angkanya.</li>
      </ul>`)}`;
}

// S4 Sinkronisasi
const SYNC_STEPS = ['Mengambil data jam…', 'Mengambil data HP…', 'Menghitung angka utama…'];
function screenSync() {
  renderHeader('Sinkronisasi', { back: true, sync: false });
  const sy = state.sync;
  const icon = (i) => {
    if (sy.status === 'error' && i === sy.step) return '<span class="text-danger">✕</span>';
    if (sy.status === 'done' || i < sy.step) return '<span class="text-primary">✓</span>';
    if (sy.status === 'running' && i === sy.step) return '<span class="spin text-primary">↻</span>';
    return '<span class="text-slate-300">○</span>';
  };
  let body = '';
  if (sy.status === 'idle') {
    body = Card(`<p class="text-sm text-muted">Terakhir diperbarui</p><p class="text-2xl font-bold tabular-nums">${hhmm(state.lastSync)}</p>
      <p class="text-sm text-muted mt-2">Sinkronisasi mengambil data terbaru dari jam dan HP, lalu menghitung ulang angka utama.</p>
      <div class="mt-4">${Button('↻ Sinkronkan sekarang', 'onclick="startSync()"')}</div>`);
  } else {
    body = Card(`<ul class="space-y-3">${SYNC_STEPS.map((t, i) => `<li class="flex items-center gap-3 text-[15px]"><span class="w-6 text-center text-lg">${icon(i)}</span>${t}</li>`).join('')}</ul>`);
    if (sy.status === 'done') {
      const r = sy.result;
      body += Card(`<div aria-live="polite"><p class="font-semibold text-primary">✓ Sinkronisasi selesai pukul ${hhmm(state.lastSync)}</p>
        <p class="mt-2 text-[15px] leading-relaxed"><span class="text-watch font-semibold">+${fmt(r.dWatch)} dari jam</span>, <span class="text-phone font-semibold">+${fmt(r.dPhone)} dari HP</span>. Angka utama sekarang <b class="tabular-nums">${fmt(r.after.total)}</b> (${r.after.source === 'phone' ? 'HP' : 'jam'}).</p></div>
        <div class="mt-4">${Button('Kembali ke Beranda', 'onclick="finishSync()"')}</div>`, '!bg-primary-soft');
    } else if (sy.status === 'error') {
      body += Card(`<div aria-live="polite"><p class="font-semibold text-danger">Tidak bisa sinkron karena tidak ada internet.</p>
        <p class="text-sm text-muted mt-1">Data terakhir (${hhmm(state.lastSync)}) tetap ditampilkan.</p></div>
        <div class="mt-4">${Button('Coba lagi', 'onclick="startSync()"')}</div>`);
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
  const max = Math.max(...rows.map((r) => r.s.total), state.target);
  const chart = rows.map(({ d, s }, i) => {
    const isToday = i === rows.length - 1;
    const hTotal = Math.max(3, (s.total / max) * 100);
    const watchShare = (s.watch / s.total) * 100;
    return `<div class="flex-1 h-full flex flex-col items-center gap-1">
      <div class="w-full flex-1 flex items-end"><div class="w-full rounded-t-md overflow-hidden flex flex-col-reverse ${isToday ? 'ring-2 ring-primary' : ''}" style="height:${hTotal}%">
        <div class="bg-watch" style="height:${Math.min(100, watchShare)}%"></div>
        <div class="bg-phone/40 flex-1"></div></div></div>
      <span class="text-xs ${isToday ? 'font-bold text-primary' : 'text-muted'}">${DAY_NAMES[d.date.getDay()]}</span></div>`;
  }).join('');
  const list = rows.slice().reverse().map(({ d, s }, i) => `
    <li class="py-3 flex items-center justify-between gap-3 ${i ? 'border-t border-slate-100' : ''}">
      <div><p class="font-semibold">${i === 0 ? 'Hari ini' : d.date.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' })}</p>
        <p class="text-xs text-muted">Utama ${SourceLabel(s.source)} · ⌚ jam ${fmt(s.watch)}</p></div>
      <div class="text-right"><p class="font-bold tabular-nums">${fmt(s.total)}</p>
        <p class="text-xs tabular-nums ${s.watchGap > 0 ? 'text-warn' : 'text-primary'}">${s.watchGap > 0 ? `−${fmt(s.watchGap)} di jam` : 'sama ✓'}</p></div>
    </li>`).join('');
  return `
    ${Card(`<div class="flex items-center justify-between mb-3"><h2 class="font-semibold">Angka utama per hari</h2></div>
      <div class="flex items-end gap-2 h-40">${chart}</div>
      <div class="flex flex-wrap gap-4 mt-3 text-xs">
        <span class="flex items-center gap-1.5"><span class="w-3 h-3 rounded-sm bg-watch"></span>Tampil di jam</span>
        <span class="flex items-center gap-1.5"><span class="w-3 h-3 rounded-sm bg-phone/40"></span>Tambahan dari HP (tidak tampil di jam)</span>
      </div>`)}
    ${Card(`<h2 class="font-semibold">Rincian</h2><ul>${list}</ul>`)}`;
}

// S6 Bagikan
function screenShare() {
  const s = summarize(today());
  renderHeader('Bagikan', { back: true, sync: false });
  return `
    <p class="text-sm text-muted -mt-1">Ini yang akan dibagikan:</p>
    <div class="rounded-card p-6 text-white bg-gradient-to-br from-primary to-teal-500 shadow-card fade-in">
      <p class="text-sm opacity-90">${longDate(new Date())}</p>
      <p class="text-5xl font-extrabold tabular-nums mt-2">${fmt(s.total)}</p>
      <p class="opacity-90">langkah · gabungan 📱 HP + ⌚ jam</p>
      <p class="text-xs opacity-75 mt-4">LangkahKu</p>
    </div>
    ${Card(`<p class="flex gap-2 text-[15px]"><span class="text-primary">✓</span>Angka ini sudah termasuk langkah dari HP dan jam.</p>
      <p class="text-sm text-muted mt-2">Angka utama ${SourceLabel(s.source)} (${fmt(s.total)}), jam ${fmt(s.watch)}.</p>`)}
    <div class="space-y-3">
      ${Button('↗ Bagikan', 'onclick="doShare()"')}
      ${Button('Salin teks', 'onclick="copyShare()"', 'secondary')}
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
  { icon: '📱⌚', title: 'HP dan jam sama-sama menghitung', text: 'Smartwatch dan HP di sakumu masing-masing menghitung langkahmu sepanjang hari.' },
  { icon: '⌚💤', title: 'Jam yang dilepas tidak melihat langkah dari HP', text: 'Saat jam dilepas, HP tetap menghitung. Jam hanya menampilkan langkah yang dihitungnya sendiri, jadi angkanya bisa lebih kecil.' },
  { icon: '✓', title: 'LangkahKu menunjukkan asal angkamu', text: 'Kami memakai hitungan tertinggi dari kedua perangkat, dan selalu memberi tahu dari mana angka itu berasal.' },
];
function screenOnboard() {
  renderHeader('', { sync: false });
  const i = state.onboardStep, o = ONBOARD[i], last = i === ONBOARD.length - 1;
  return `
    <div class="min-h-[70vh] flex flex-col justify-center">
      ${Card(`<div class="text-5xl text-center">${o.icon}</div>
        <h2 class="text-xl font-bold text-center mt-4">${o.title}</h2>
        <p class="text-center text-[15px] leading-relaxed text-muted mt-2">${o.text}</p>
        <div class="flex justify-center gap-2 mt-5" aria-label="Kartu ${i + 1} dari ${ONBOARD.length}">${ONBOARD.map((_, j) => `<span class="h-2 rounded-full ${j === i ? 'w-6 bg-primary' : 'w-2 bg-slate-300'}"></span>`).join('')}</div>`)}
      <div class="mt-5 space-y-3">
        ${Button(last ? 'Mulai' : 'Lanjut', `onclick="onboardNext()"`)}
        ${last ? '' : `<button onclick="onboardDone()" class="w-full min-h-[44px] text-muted font-semibold">Lewati</button>`}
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

/* ---------- Sheet target (INTERACTION §4) ---------- */
window.openSheet = () => {
  $('targetInput').value = state.target;
  $('quickTargets').innerHTML = [5000, 7500, 10000].map((v) => `<button data-v="${v}" class="flex-1 min-h-[44px] rounded-btn border border-slate-300 font-semibold tabular-nums hover:border-primary">${fmt(v)}</button>`).join('');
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

/* ---------- Router (INTERACTION §1) ---------- */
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
