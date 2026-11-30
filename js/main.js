// KancaGem - navbar & footer bersama, saklar tema, pencarian & katalog beranda
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const page = location.pathname.split('/').pop() || 'index.html';
/* ---------- Ikon (SVG garis, satu keluarga untuk semua halaman) ---------- */
const _i = (d) => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICON = {
  home: _i('<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'),
  grid: _i('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>'),
  gamepad: _i('<path d="M6 12h4M8 10v4"/><circle cx="15" cy="13" r="1"/><circle cx="18" cy="11" r="1"/><path d="M17.3 5H6.7a4 4 0 0 0-3.9 3.2L2 15a3 3 0 0 0 5.2 2L8 16h8l.8 1a3 3 0 0 0 5.2-2l-.8-6.8A4 4 0 0 0 17.3 5z"/>'),
  receipt: _i('<path d="M4 2v20l3-2 2 2 3-2 3 2 2-2 3 2V2l-3 2-2-2-3 2-3-2-2 2z"/><path d="M8 9h8M8 13h6"/>'),
  user: _i('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
  moon: _i('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>'),
  sun: _i('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  search: _i('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
  star: _i('<path d="m12 2 3 6.5 7 .9-5.1 4.8 1.3 7-6.2-3.5-6.2 3.5 1.3-7L2 9.4l7-.9z"/>'),
  trophy: _i('<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>'),
  zap: _i('<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'),
  play: _i('<circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4z"/>'),
  shield: _i('<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>'),
  gift: _i('<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>'),
  send: _i('<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>'),
  help: _i('<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 1-1 1.7M12 17h.01"/>'),
  file: _i('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>'),
  chart: _i('<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>'),
  target: _i('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>'),
  spin: _i('<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>'),
  db: _i('<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>'),
  calendar: _i('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>'),
  menu: _i('<path d="M4 6h16M4 12h16M4 18h16"/>'),
  lock: _i('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
  chat: _i('<path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 20.5l1.7-5.3A8.4 8.4 0 1 1 21 11.5z"/>'),
};


/* ---------- Logo (slot gambar: lihat BRAND di data.js) ---------- */
// Gambar logo diambil dari BRAND.logo. Kalau file tidak ada, tampil ubin "KG" sebagai cadangan.
const logoMark = (size = 36) => `<img src="${BRAND.logo}" alt="Logo ${BRAND.name}" width="${size}" height="${size}" class="logo-img" style="width:${size}px;height:${size}px" />`;
document.addEventListener('error', (e) => {
  const t = e.target;
  if (!t || !t.classList || !t.classList.contains('logo-img')) return;
  const size = t.getAttribute('width') || 36;
  t.outerHTML = `<span class="logo-fallback" style="width:${size}px;height:${size}px;font-size:${Math.round(size * 0.42)}px">KG</span>`;
}, true);
const hydrateLogos = () => $$('[data-logo]').forEach((el) => { el.innerHTML = logoMark(Number(el.dataset.logo) || 36); });

// Chip saldo KancaKoin di header (ikut berubah saat koin bertambah/berkurang)
function refreshCoinChip() {
  $$('[data-coin-chip]').forEach((chip) => {
    const lv = Reward.level();
    $('[data-coin-num]', chip).textContent = Reward.coins().toLocaleString('id-ID');
    chip.title = `KancaKoin kamu · Level ${lv.lv} ${lv.name}`;
  });
}

/* ---------- Navbar, banner & footer ---------- */
const USER = (() => { try { return JSON.parse(localStorage.getItem('kg-user')); } catch (e) { return null; } })();
const NAV = [
  ['index.html', 'Beranda', ICON.home],
  ['katalog.html', 'Semua Game', ICON.grid],
  ['invoice.html', 'Cek Pesanan', ICON.search],
  ['referral.html', 'Referral', ICON.star],
  ['akun.html', 'Akun', ICON.user],
];

const TICKER = (() => {
  const one = `<p class="shrink-0 whitespace-nowrap px-8"><span class="mr-2 rounded bg-navy px-1.5 py-0.5 align-middle font-pixel text-[10px] text-kanca-lime">INFO</span>BONUS STAGE! Ketik kode <a href="promo.html" class="font-bold underline">${PROMO.code}</a> di halaman bayar, hemat ${PROMO.percent}% semua game.</p>`;
  return one.repeat(3);
})();

function renderHeader() {
  const el = $('#site-header');
  if (!el) return;
  const links = (cls) => NAV.map(([href, label, ico]) => {
    const active = href === page || (page === 'index.html' && label === 'Beranda') || (page === 'topup.html' && label === 'Semua Game');
    return `<a href="${href}" class="${cls} ${active ? 'border-2 border-kanca-teal bg-kanca-teal/20 text-kanca-teal' : 'border-2 border-line bg-sub hover:border-kanca-teal'} whitespace-nowrap rounded px-3 py-2 text-[13px] font-bold shadow-[2px_2px_0_rgb(1_22_56/.30)]"><span class="inline-flex items-center gap-1.5">${ico}${label}</span></a>`;
  }).join('');
  el.innerHTML = `
  <header class="blue-zone sticky top-0 z-40 bg-surface/95 backdrop-blur border-b border-line">
    <div class="mx-auto max-w-[1320px] px-5 sm:px-10 h-[72px] flex items-center gap-3">
      <a href="index.html" class="flex items-center gap-2 shrink-0">
        <span class="rounded border-2 border-kanca-teal p-0.5">${logoMark(32)}</span>
        <span class="leading-none"><span class="block font-ps text-[12px]">${BRAND.name}</span><span class="block text-[12px] text-muted mt-1.5">${BRAND.tagline}</span></span>
      </a>
      <nav class="hidden xl:flex items-center gap-2 ml-4">${links('')}</nav>
      <a href="katalog.html" class="hidden xl:flex ml-auto flex-col items-center rounded border-2 border-line bg-sub px-3 py-1 text-[11px] font-bold shadow-[2px_2px_0_rgb(1_22_56/.30)] hover:border-kanca-teal">${ICON.search}Cari</a>
      <div class="flex items-center gap-2 ml-auto xl:ml-0">
        <a href="promo.html#kancakoin" data-coin-chip class="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-sub px-2.5 font-pixel text-[12px] hover:bg-line/40"><span class="h-2.5 w-2.5 rounded-sm bg-kanca-coral"></span><b data-coin-num>0</b><span class="sr-only"> KancaKoin</span></a>
        <button id="menu-toggle" aria-label="Menu" aria-expanded="false" class="xl:hidden w-9 h-9 grid place-items-center rounded-lg border border-line bg-sub">${ICON.menu}</button>
      </div>
    </div>
    <nav id="mobile-menu" class="hidden xl:hidden max-h-[75vh] overflow-y-auto border-t border-line px-4 py-3 flex-col gap-1">
      <label class="flex items-center gap-2 h-10 px-3 mb-1 rounded-lg border border-line bg-sub text-muted">
        <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
        <input data-search type="search" placeholder="Cari judul game" class="w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted" />
      </label>
      ${links('block py-2.5')}
      <a href="bantuan.html" class="block px-3 py-2.5 text-[13px] font-semibold">Pusat Bantuan</a>
    </nav>
  </header>
  <div class="overflow-hidden border-b border-navy/40 bg-kanca-lime font-bold text-navy" role="region" aria-label="Pengumuman">
    <div class="kg-marquee py-2.5 text-[13px] sm:text-sm">${TICKER}${TICKER}</div>
  </div>`;
}

function renderBottomNav() {
  if (page === 'topup.html') return; // halaman top up punya bar total sendiri
  const items = [['index.html', 'Beranda', ICON.home], ['katalog.html', 'Katalog', ICON.grid], ['invoice.html', 'Pesanan', ICON.receipt], ['akun.html', 'Akun', ICON.user], ['index.html#katalog', 'BELI', ICON.gamepad]];
  document.body.classList.add('has-bn');
  const nav = document.createElement('nav');
  nav.id = 'bottom-nav'; nav.setAttribute('aria-label', 'Menu utama');
  nav.className = 'blue-zone fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t-2 border-line bg-surface/95 backdrop-blur lg:hidden';
  nav.innerHTML = items.map(([h, l, i]) => `<a href="${h}" class="flex flex-col items-center gap-0.5 py-2 ${l === 'BELI' ? 'bg-kanca-coral font-bold text-navy' : h === page ? 'bg-kanca-coral/15 text-kanca-ember' : 'text-muted'}"><span class="text-xl leading-none">${i}</span><span class="font-pixel text-[10px]">${l}</span></a>`).join('');
  document.body.appendChild(nav);
}

function renderFooter() {
  const el = $('#site-footer');
  if (!el) return;
  const col = (title, items) => `<div><h4 class="mb-5 font-ps text-[10px] tracking-widest text-muted">${title}</h4><ul class="space-y-4 text-[14px]">${items.map(([l, h, i]) => `<li><a href="${h}" class="inline-flex items-center gap-2.5 underline decoration-line underline-offset-4 hover:text-kanca-teal"><span class="text-muted">${ICON[i]}</span>${l}</a></li>`).join('')}</ul></div>`;
  const btn = 'inline-flex items-center gap-2 rounded border-2 border-line bg-sub px-4 py-2.5 text-[14px] font-bold shadow-[3px_3px_0_rgb(1_22_56/.30)] hover:border-kanca-teal';
  el.innerHTML = `
  <footer class="blue-zone footer-blur mt-20 border-t-4 border-navy/60 pb-10 pt-14">
    <div class="mx-auto max-w-[1320px] px-5 sm:px-10">
      <div class="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:grid-cols-[1.3fr_repeat(4,1fr)]">
        <div class="col-span-2 sm:col-span-3 lg:col-span-1">
          <p class="font-ps text-[11px] text-kanca-teal">CREDITS</p>
          <div class="mt-4 flex items-center gap-3">${logoMark(36)}<p class="text-xl font-bold">KancaGem</p></div>
          <p class="mt-3 max-w-[260px] text-[14px] text-kanca-teal/90">Masukkan koin, diamond meluncur instan. Solusi top-up arcade terpercaya se-Indonesia.</p>
          <div class="mt-5 flex flex-wrap gap-3"><a href="https://wa.me/" target="_blank" rel="noopener" class="${btn}">${ICON.chat} WhatsApp</a><a href="https://t.me/" target="_blank" rel="noopener" class="${btn}">${ICON.send} Telegram</a></div>
        </div>
        ${col('JELAJAH', [['Beranda', 'index.html', 'home'], ['Semua game', 'katalog.html', 'grid'], ['Promo & KancaKoin', 'promo.html', 'zap'], ['Referral', 'referral.html', 'gift']])}
        ${col('PESANAN & AKUN', [['Cek pesanan', 'invoice.html', 'receipt'], ['Akun', 'akun.html', 'user'], ['WhatsApp', 'https://wa.me/', 'chat'], ['Telegram', 'https://t.me/', 'send']])}
        ${col('ALAT PEMAIN', [['Kalkulator winrate', 'alat.html#winrate', 'chart'], ['Kalkulator K/D & Booyah', 'alat.html#kd', 'target'], ['Kalkulator spin & event', 'alat.html#spin', 'spin'], ['Kalkulator nominal', 'alat.html#nominal', 'db'], ['Kalkulator langganan', 'alat.html#langganan', 'calendar']])}
        ${col('KETENTUAN', [['Pusat bantuan', 'bantuan.html', 'help'], ['Syarat & ketentuan', 'tentang.html#syarat', 'file'], ['Kebijakan privasi', 'tentang.html#privasi', 'shield']])}
      </div>
      <div class="mt-12 border-t-2 border-dashed border-line pt-6">
        <p class="font-ps text-[10px] tracking-widest text-muted">BAYAR PAKAI</p>
        <div class="mt-4 flex flex-wrap gap-3">${['QRIS', 'DANA', 'GoPay', 'OVO', 'ShopeePay', 'M-banking'].map((m) => `<span class="rounded border-2 border-line bg-sub px-3 py-1.5 text-[13px] font-bold shadow-[2px_2px_0_rgb(1_22_56/.30)]">${m}</span>`).join('')}</div>
      </div>
      <p class="mt-8 text-center text-[13px] text-muted">© ${new Date().getFullYear()} KancaGem. Toko top up independen, tidak berafiliasi dengan pengembang game mana pun. Seluruh merek dagang milik pemiliknya masing-masing.</p>
      <p class="mt-4 text-center font-ps text-[10px] text-kanca-lime">GAME OVER? TOP UP LAGI.</p>
    </div>
  </footer>`;
}

/* ---------- Tombol WhatsApp melayang ---------- */
function renderFloatWA() {
  if (page === 'topup.html') return;
  const a = document.createElement('a');
  a.href = 'https://wa.me/'; a.target = '_blank'; a.rel = 'noopener';
  a.setAttribute('aria-label', 'Chat WhatsApp, tanya penjual langsung');
  a.className = 'btn-pixel fixed bottom-24 right-4 z-30 flex items-center gap-2 rounded-full border-2 border-white/80 bg-[#16A34A] p-1.5 text-[13px] text-white shadow-lg sm:pr-4 lg:bottom-6';
  a.innerHTML = `<span class="grid h-9 w-9 place-items-center rounded-full bg-white/20">${ICON.chat}</span><span class="hidden text-left leading-tight sm:block"><b class="block">Chat WhatsApp</b><span class="text-[11px] text-white/90">Tanya penjual langsung</span></span>`;
  document.body.appendChild(a);
}

/* ---------- Popup pembelian terakhir (beranda & katalog) ---------- */
function initPurchaseToast() {
  if (page !== 'index.html' && page !== 'katalog.html') return;
  const box = document.createElement('div');
  box.className = 'fixed bottom-24 left-4 z-30 hidden max-w-[290px] items-center gap-3 rounded-lg border-2 border-royal bg-surface p-3 text-[13px] shadow-lg lg:bottom-6';
  box.setAttribute('role', 'status');
  document.body.appendChild(box);
  let n = 0, t;
  const show = () => {
    const o = RECENT_ORDERS[n++ % RECENT_ORDERS.length];
    box.innerHTML = `<span class="grid h-8 w-8 shrink-0 place-items-center rounded bg-kanca-lime font-pixel text-navy">$</span><span class="min-w-0"><b class="block truncate">${o.item} — ${o.game}</b><span class="text-xs text-muted">Baru saja dibeli · ${o.time}</span></span><button aria-label="Tutup" class="ml-1 text-muted">✕</button>`;
    box.classList.remove('hidden'); box.classList.add('flex');
    $('button', box).onclick = hide;
    t = setTimeout(hide, 6000);
  };
  const hide = () => { clearTimeout(t); box.classList.add('hidden'); box.classList.remove('flex'); };
  setTimeout(() => { show(); setInterval(show, 20000); }, 4000);
}

/* ---------- Koin pixel (dipakai di latar; bisa diberi class & style) ---------- */
const coinSvg = (cls = '', style = '') => `<svg class="${cls}" style="${style}" viewBox="0 0 10 10" shape-rendering="crispEdges" aria-hidden="true"><path fill="#B78F12" d="M3 0h4v1H3zM2 1h6v1H2zM1 2h8v1H1zM0 3h10v4H0zM1 7h8v1H1zM2 8h6v1H2zM3 9h4v1H3z"/><path fill="#EEC643" d="M3 1h4v1H3zM2 2h6v1H2zM1 3h8v4H1zM2 7h6v1H2zM3 8h4v1H3z"/><path fill="#FFF3C4" d="M3 2h2v1H3zM2 3h1v2H2z"/><path fill="#B78F12" d="M4 3h2v4H4z"/></svg>`;

/* ---------- Latar hidup (hanya di belakang konten) ---------- */
// Semua ikon latar bergerak: berlian & tanda plus (plus ikut berputar), koin melayang sambil berputar seperti koin arkade.
function initBg() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const cols = ['#0D21A1', '#EEC643', '#011638', '#4B63DE'];
  const mobile = innerWidth < 640;
  const sprites = [
    { cls: '', draw: (c) => `<path fill="${c}" d="M3 0h2v1H3zM2 1h4v1H2zM1 2h6v1H1zM2 3h4v1H2zM3 4h2v1H3zM3 5h2v1H3z"/>` },   // berlian
    { cls: 'plus-fx', draw: (c) => `<path fill="${c}" d="M3 0h2v3H3zM0 3h8v2H0zM3 5h2v3H3z"/>` },                                // plus
  ];
  const box = document.createElement('div');
  box.className = 'bg-fx'; box.setAttribute('aria-hidden', 'true');
  const stars = Array.from({ length: 28 }, () => `<i style="left:${rnd(0, 100).toFixed(1)}%;top:${rnd(0, 100).toFixed(1)}%;background:${cols[Math.floor(rnd(0, 4))]};animation-delay:${rnd(0, 3).toFixed(1)}s;animation-duration:${rnd(1.6, 3.6).toFixed(1)}s"></i>`).join('');
  // Waktu naik 12-26 dtk, delay negatif supaya sejak awal sudah tersebar di layar
  const fly = () => `left:${rnd(2, 96).toFixed(1)}%;--sway:${Math.round(rnd(-50, 50))}px;--dur:${rnd(12, 26).toFixed(0)}s;--dl:-${rnd(0, 26).toFixed(0)}s`;
  const floats = Array.from({ length: mobile ? 8 : 16 }, (_, k) => {
    const sz = Math.round(rnd(14, 24)), sp = sprites[k % 2];
    return `<svg class="${sp.cls}" viewBox="0 0 8 8" shape-rendering="crispEdges" width="${sz}" height="${sz}" style="${fly()}">${sp.draw(cols[k % 4])}</svg>`;
  }).join('');
  const coins = Array.from({ length: mobile ? 5 : 10 }, () => {
    const sz = Math.round(rnd(18, 28));
    return coinSvg('coin-fx', `${fly()};--flip:${rnd(1.1, 2).toFixed(1)}s;width:${sz}px;height:${sz}px`);
  }).join('');
  box.innerHTML = stars + floats + coins;
  document.body.prepend(box);
}

/* ---------- Tema Light/Dark ---------- */
function initTheme() {
  const root = document.documentElement;
  const icon = $('#theme-icon');
  const sync = () => { if (icon) icon.innerHTML = root.classList.contains('dark') ? ICON.sun : ICON.moon; };
  sync();
  $('#theme-toggle')?.addEventListener('click', () => {
    root.classList.toggle('dark');
    try { localStorage.setItem('kg-theme', root.classList.contains('dark') ? 'dark' : 'light'); } catch (e) {}
    sync();
  });
  $('#menu-toggle')?.addEventListener('click', () => {
    const m = $('#mobile-menu');
    m.classList.toggle('hidden'); m.classList.toggle('flex');
    $('#menu-toggle').setAttribute('aria-expanded', String(!m.classList.contains('hidden')));
  });
}

/* ---------- Katalog game (beranda) ---------- */
const state = { cat: 'Semua', q: '' };
const HOME_LIMIT = 12; // batas judul per kategori di beranda (katalog.html menampilkan semuanya)

const gameCard = (g, top = false) => `
  <a href="topup.html?game=${g.slug}" class="pxl-card block p-2 hover:-translate-y-0.5">
    <div class="ph aspect-square rounded-lg relative">
      ${top ? '<span class="absolute top-1 right-1 rounded bg-kanca-paprika px-1.5 py-0.5 font-pixel text-[10px] text-white">TOP</span>' : ''}
      <span class="ph-label">[${g.code}]</span>
    </div>
    <p class="mt-2 truncate text-xs font-semibold">${g.name}</p>
    <p class="truncate text-[11px] text-muted">${g.dev}</p>
    <p class="mt-1 text-xs font-bold font-mono">${rupiah(g.price)}</p>
  </a>`;

const GRID = 'grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6';

function renderCatalog() {
  const el = $('#catalog');
  if (!el) return;
  const q = state.q.trim().toLowerCase();
  let html = '';

  if (q) {
    const hits = GAMES.filter((g) => (g.name + ' ' + g.dev + ' ' + g.code).toLowerCase().includes(q));
    html = `<h2 class="font-pixel text-base mb-4">HASIL "${state.q.trim().toUpperCase()}" <span class="text-muted text-xs">${hits.length} game</span></h2>` +
      (hits.length ? `<div class="${GRID}">${hits.map((g) => gameCard(g)).join('')}</div>`
        : '<div class="pxl-card p-10 text-center text-sm text-muted">Game tidak ditemukan. Coba kata kunci lain.</div>');
  } else if (state.cat === 'Semua') {
    const tops = GAMES.filter((g) => g.top);
    html = `
      <section>
        <div class="sec-head mb-5"><span class="sec-title sec-white"><span class="rounded bg-royal-deep px-1.5 py-1 text-[9px] text-white">P1</span>${ICON.gamepad}SELECT PLAYER</span><span class="sec-sub">Pilih game</span><i class="sec-line"></i><a href="katalog.html" class="text-xs font-bold text-kanca-ember hover:underline">${GAMES.length} game</a></div>
        <div class="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7">${tops.map((g) => gameCard(g, true)).join('')}</div>
      </section>` +
      CATEGORIES.map((c) => {
        const all = GAMES.filter((g) => g.cat === c);
        const list = window.FULL_CATALOG ? all : all.slice(0, HOME_LIMIT);
        const total = all.length;
        const count = list.length < total
          ? `<button data-cat="${c}" class="text-xs font-bold text-kanca-ember hover:underline">Semua ${total} game</button>`
          : `<span class="text-xs font-bold text-kanca-ember">${total} game</span>`;
        return `<section class="mt-10">
          <div class="sec-head mb-4"><span class="sec-title sec-white text-[11px]">${c.toUpperCase()}</span><i class="sec-line"></i>${count}</div>
          <div class="${GRID}">${list.map((g) => gameCard(g)).join('')}</div>
        </section>`;
      }).join('');
  } else {
    const list = GAMES.filter((g) => g.cat === state.cat);
    html = `<h2 class="font-pixel text-base mb-4">${state.cat.toUpperCase()} <span class="text-muted text-xs">${list.length} game</span></h2><div class="${GRID}">${list.map((g) => gameCard(g)).join('')}</div>`;
  }
  el.innerHTML = html;
  $$('[data-cat]', el).forEach((b) => b.addEventListener('click', () => setCat(b.dataset.cat, true)));
}

function renderChips() {
  const el = $('#chips');
  if (!el) return;
  el.innerHTML = ['Semua', ...CATEGORIES].map((c) =>
    `<button data-chip="${c}" class="${state.cat === c && !state.q ? 'chip-on' : 'bg-surface hover:bg-sub'} shrink-0 rounded border-2 border-line px-4 py-2 text-[14px] font-bold shadow-[2px_2px_0_rgb(1_22_56/.30)]">${c}</button>`).join('');
  $$('[data-chip]', el).forEach((b) => b.addEventListener('click', () => setCat(b.dataset.chip)));
}

function setCat(c, scroll = false) {
  state.cat = c; state.q = '';
  $$('[data-search]').forEach((i) => (i.value = ''));
  renderChips(); renderCatalog();
  if (scroll) $('#chips')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function initSearch() {
  $$('[data-search]').forEach((input) => {
    input.addEventListener('input', () => {
      state.q = input.value;
      $$('[data-search]').forEach((o) => { if (o !== input) o.value = input.value; });
      renderChips(); renderCatalog();
    });
    input.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      if ($('#catalog')) $('#chips')?.scrollIntoView({ behavior: 'smooth' });
      else location.href = 'index.html?q=' + encodeURIComponent(input.value.trim()); // dari halaman lain
    });
  });
  const q = new URLSearchParams(location.search).get('q');
  if (q && $('#catalog')) { state.q = q; $$('[data-search]').forEach((i) => (i.value = q)); }
}

/* ---------- Hero carousel ---------- */
function initHero() {
  const box = $('#hero-slide');
  if (!box) return;
  let i = 0;
  const draw = () => {
    const s = HERO_SLIDES[i];
    box.innerHTML = `
      <div class="flex-1">
        <p class="kg-blink font-ps text-[11px] text-kanca-teal">PRESS START</p><p class="mt-2 font-ps text-[9px] text-kanca-ember">${s.tag}</p>
        <h2 class="mt-3 text-2xl font-extrabold leading-tight sm:text-3xl">${s.title}</h2>
        <a href="${s.href}" class="btn-pixel coin-btn mt-5 inline-flex items-center gap-2 rounded-md bg-kanca-lime px-4 py-2 font-pixel text-[11px] font-bold text-navy">INSERT COIN ▶</a>
      </div>
      <div class="ph hidden aspect-[4/3] w-[38%] rounded-lg sm:grid"><span class="ph-label">[${s.code}]</span></div>
      <span class="kg-blink absolute bottom-3 right-4 font-ps text-[9px] text-kanca-teal">${i + 1}P ▸ READY</span>`;
    $$('[data-dot]').forEach((d, n) => d.classList.toggle('bg-kanca-teal', n === i));
    $$('[data-dot]').forEach((d, n) => d.classList.toggle('bg-line', n !== i));
    $$('[data-player]').forEach((b, n) => b.classList.toggle('chip-on', n === i));
  };
  const go = (n) => { i = n; draw(); };
  $$('[data-player]').forEach((b, n) => b.addEventListener('click', () => go(n)));
  go(0);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(() => { if (!document.hidden) go((i + 1) % HERO_SLIDES.length); }, 5500);
}

/* ---------- Pembelian terakhir & cek pesanan ---------- */
function initHome() {
  const nGames = $('[data-stat="games"]'), minPrice = $('[data-stat="min-price"]');
  if (nGames) nGames.textContent = `${GAMES.length} Judul`;
  if (minPrice) minPrice.textContent = rupiah(Math.min(...GAMES.map((g) => g.price)));
  const list = $('#recent-list');
  if (list) {
    list.innerHTML = RECENT_ORDERS.map((o, n) => `
      <li class="hs-row grid flex-1 grid-cols-[44px_1fr_auto] items-center gap-3 border-b-2 border-dashed border-line py-3.5 last:border-0">
        <span class="font-ps text-[12px] text-kanca-ember">0${n + 1}</span>
        <span><b class="block text-[14px] text-kanca-teal">${o.item}</b><span class="block text-[13px] text-muted">${o.game}</span></span>
        <span class="text-[13px] text-muted">${o.time}</span>
      </li>`).join('');
  }
  $('#track-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = $('#track-input').value.trim().replace(/^#/, '');
    if (v) location.href = 'invoice.html?id=' + encodeURIComponent(v);
  });
}

// Fitur Produk & Jasa sudah dihapus: buang sisa pesanannya dari localStorage perangkat ini (sekali jalan)
(function purgeLegacyOrders() {
  try {
    const all = JSON.parse(localStorage.getItem('kg-orders') || '{}');
    let dirty = false;
    Object.keys(all).forEach((k) => { if (all[k] && (all[k].manual || all[k].game === 'Produk & Jasa')) { delete all[k]; dirty = true; } });
    if (dirty) localStorage.setItem('kg-orders', JSON.stringify(all));
  } catch (e) {}
})();

document.addEventListener('DOMContentLoaded', () => {
  renderHeader(); renderFooter(); $$('[data-ico]').forEach((e) => { e.innerHTML = ICON[e.dataset.ico] || ''; }); renderBottomNav(); renderFloatWA(); initPurchaseToast(); initBg(); initTheme();
  hydrateLogos(); refreshCoinChip(); window.addEventListener('kg-reward', refreshCoinChip);
  initSearch(); renderChips(); renderCatalog(); initHero(); initHome();
});