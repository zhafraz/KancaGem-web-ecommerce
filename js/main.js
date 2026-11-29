// KancaGem - navbar & footer bersama, saklar tema, pencarian & katalog beranda
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const page = location.pathname.split('/').pop() || 'index.html';

/* ---------- Navbar, banner & footer ---------- */
const NAV = [
  ['index.html', 'Beranda'],
  ['index.html#katalog', 'Semua Game'],
  ['invoice.html', 'Cek Pesanan'],
  ['promo.html', 'Promo'],
];

function renderHeader() {
  const el = $('#site-header');
  if (!el) return;
  const links = (cls) => NAV.map(([href, label]) => {
    const active = href === page || (page === 'index.html' && label === 'Beranda') || (page === 'topup.html' && label === 'Semua Game');
    return `<a href="${href}" class="${cls} ${active ? 'bg-kanca-yellow/15 border border-kanca-yellow text-kanca-orange' : 'border border-transparent hover:bg-sub'} rounded-lg px-3 py-1.5 text-[13px] font-semibold">${label}</a>`;
  }).join('');
  el.innerHTML = `
  <header class="sticky top-0 z-40 bg-surface/95 backdrop-blur border-b border-line">
    <div class="mx-auto max-w-[1180px] px-4 h-14 flex items-center gap-3">
      <a href="index.html" class="flex items-center gap-2 shrink-0">
        <span class="grid place-items-center w-9 h-9 rounded-lg bg-[#1E293B] text-kanca-yellow font-pixel text-sm">KG</span>
        <span class="leading-none"><span class="block font-pixel text-[15px] font-bold">KANCAGEM</span><span class="block font-pixel text-[8px] text-muted mt-0.5">TOP UP GAME</span></span>
      </a>
      <nav class="hidden lg:flex items-center gap-1 ml-3">${links('')}</nav>
      <label class="hidden lg:flex items-center gap-2 ml-auto w-44 xl:w-60 h-9 px-3 rounded-lg border border-line bg-sub text-muted">
        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
        <input data-search type="search" placeholder="Cari game..." class="w-full bg-transparent text-[13px] text-ink outline-none placeholder:text-muted" />
      </label>
      <div class="flex items-center gap-2 ml-auto lg:ml-0">
        <button id="theme-toggle" aria-label="Ganti tema" class="w-9 h-9 grid place-items-center rounded-lg border border-line bg-sub hover:bg-line/40"><span id="theme-icon">🌙</span></button>
        <a href="invoice.html" class="hidden xl:inline-flex h-9 items-center rounded-lg border border-line bg-sub px-3 text-[13px] font-semibold hover:bg-line/40">Cek Transaksi</a>
        <a href="tentang.html" class="btn-pixel hidden sm:inline-flex h-9 items-center rounded-lg bg-kanca-yellow px-3 text-[13px] font-bold text-[#1E293B]">Masuk / Daftar</a>
        <button id="menu-toggle" aria-label="Menu" aria-expanded="false" class="lg:hidden w-9 h-9 grid place-items-center rounded-lg border border-line bg-sub">☰</button>
      </div>
    </div>
    <nav id="mobile-menu" class="hidden lg:hidden border-t border-line px-4 py-3 flex-col gap-1">
      <label class="flex items-center gap-2 h-10 px-3 mb-1 rounded-lg border border-line bg-sub text-muted">
        <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
        <input data-search type="search" placeholder="Cari game..." class="w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted" />
      </label>
      ${links('block py-2.5')}
      <a href="tentang.html" class="block px-3 py-2.5 text-[13px] font-semibold sm:hidden">Masuk / Daftar</a>
      <a href="tentang.html#faq" class="block px-3 py-2.5 text-[13px] font-semibold">Tentang &amp; Bantuan</a>
    </nav>
  </header>
  <div class="bg-mint border-b border-line">
    <p class="mx-auto max-w-[1180px] px-4 py-2.5 text-center text-[13px] sm:text-sm">
      <span class="font-pixel text-[9px] bg-[#475569] text-white rounded px-1.5 py-0.5 mr-2 align-middle">INFO</span>
      BONUS STAGE! Ketik kode <a href="promo.html" class="font-bold underline">${PROMO.code}</a> di halaman bayar, hemat ${PROMO.percent}% semua game.
    </p>
  </div>`;
}

function renderFooter() {
  const el = $('#site-footer');
  if (!el) return;
  const col = (title, items) => `<div><h4 class="text-[13px] font-bold mb-3">${title}</h4><ul class="space-y-2 text-[13px] text-muted">${items.map(([l, h]) => `<li><a href="${h}" class="hover:text-ink">${l}</a></li>`).join('')}</ul></div>`;
  el.innerHTML = `
  <footer class="mx-auto max-w-[1180px] px-4 pb-10">
    <div class="pxl-card p-6 sm:p-8">
      <div class="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-[1.3fr_repeat(4,1fr)]">
        <div class="col-span-2 sm:col-span-3 lg:col-span-1">
          <p class="font-pixel text-[9px] text-muted">CREDITS</p>
          <p class="mt-2 text-lg font-bold">KancaGem</p>
          <p class="mt-2 text-[13px] text-muted max-w-[260px]">Masukkan koin, diamond meluncur instan. Solusi top-up arcade terpercaya se-Indonesia.</p>
          <a href="https://wa.me/" class="mt-4 inline-flex items-center gap-2 rounded-lg border border-line bg-sub px-3 py-1.5 text-[13px] font-semibold">💬 WhatsApp</a>
        </div>
        ${col('JELAJAH', [['Beranda', 'index.html'], ['Semua game', 'index.html#katalog'], ['Produk & jasa', 'index.html#katalog'], ['Referral', 'promo.html']])}
        ${col('PESANAN & AKUN', [['Cek pesanan', 'invoice.html'], ['Akun', 'tentang.html'], ['WhatsApp', 'https://wa.me/'], ['Telegram', 'https://t.me/']])}
        ${col('ALAT PEMAIN', [['Cek Skin MLBB', '#'], ['Kalkulator winrate', '#'], ['Kalkulator K/D & Booyah', '#'], ['Kalkulator spin & event', '#'], ['Kalkulator nominal', 'topup.html']])}
        ${col('KETENTUAN', [['Pusat bantuan', 'tentang.html#faq'], ['Syarat & ketentuan', 'tentang.html#faq'], ['Kebijakan privasi', 'tentang.html#faq']])}
      </div>
      <div class="mt-8 border-t border-line pt-5">
        <p class="font-pixel text-[9px] text-muted">BAYAR PAKAI</p>
        <div class="mt-3 flex flex-wrap gap-2">${['QRIS', 'DANA', 'GoPay', 'OVO', 'ShopeePay', 'M-banking'].map((p) => `<span class="rounded-md border border-line bg-sub px-3 py-1 text-xs font-bold">${p}</span>`).join('')}</div>
      </div>
      <div class="mt-6 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
        <p>© ${new Date().getFullYear()} KancaGem. Seluruh merek dagang milik pemiliknya masing-masing.</p>
        <p class="font-pixel text-[10px] text-ink">GAME OVER? TOP UP LAGI.</p>
      </div>
    </div>
  </footer>`;
}

/* ---------- Tema Light/Dark ---------- */
function initTheme() {
  const root = document.documentElement;
  const icon = $('#theme-icon');
  const sync = () => { if (icon) icon.textContent = root.classList.contains('dark') ? '☀️' : '🌙'; };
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

const gameCard = (g, top = false) => `
  <a href="topup.html?game=${g.slug}" class="pxl-card block p-2 hover:-translate-y-0.5">
    <div class="ph aspect-square rounded-lg relative">
      ${top ? '<span class="absolute top-1 right-1 rounded bg-kanca-red px-1.5 py-0.5 font-pixel text-[9px] text-white">TOP</span>' : ''}
      <span class="ph-label">[${g.code}]</span>
    </div>
    <p class="mt-2 truncate text-xs font-semibold">${g.name}</p>
    <p class="truncate text-[11px] text-muted">${g.dev}</p>
    <p class="mt-1 text-xs font-bold">${rupiah(g.price)}</p>
  </a>`;

const GRID = 'grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6';

function renderCatalog() {
  const el = $('#catalog');
  if (!el) return;
  const q = state.q.trim().toLowerCase();
  let html = '';

  if (q) {
    const hits = GAMES.filter((g) => (g.name + ' ' + g.dev + ' ' + g.code).toLowerCase().includes(q));
    html = `<h2 class="font-pixel text-base mb-4">HASIL "${state.q.trim().toUpperCase()}" <span class="text-muted text-xs">${hits.length} judul</span></h2>` +
      (hits.length ? `<div class="${GRID}">${hits.map((g) => gameCard(g)).join('')}</div>`
        : '<div class="pxl-card p-10 text-center text-sm text-muted">Game tidak ditemukan. Coba kata kunci lain.</div>');
  } else if (state.cat === 'Semua') {
    const tops = GAMES.filter((g) => g.top);
    html = `
      <section>
        <div class="mb-4 flex items-center justify-between">
          <h2 class="flex items-center gap-2 font-pixel text-lg"><span class="rounded bg-[#475569] px-1.5 py-0.5 text-[9px] text-white">P1</span>SELECT GAME</h2>
          <span class="text-xs font-semibold text-muted">399 Judul</span>
        </div>
        <div class="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7">${tops.map((g) => gameCard(g, true)).join('')}</div>
      </section>` +
      CATEGORIES.map((c) => {
        const list = GAMES.filter((g) => g.cat === c).slice(0, 6);
        return `<section class="mt-10">
          <div class="mb-3 flex items-center justify-between border-b border-line pb-2">
            <h3 class="text-[13px] font-bold uppercase tracking-wide">${c}</h3>
            <button data-cat="${c}" class="text-xs font-bold text-kanca-orange hover:underline">Semua ${CATEGORY_TOTALS[c]}</button>
          </div>
          <div class="${GRID}">${list.map((g) => gameCard(g)).join('')}</div>
        </section>`;
      }).join('');
  } else {
    const list = GAMES.filter((g) => g.cat === state.cat);
    html = `<h2 class="font-pixel text-base mb-4">${state.cat.toUpperCase()} <span class="text-muted text-xs">${list.length} judul</span></h2><div class="${GRID}">${list.map((g) => gameCard(g)).join('')}</div>`;
  }
  el.innerHTML = html;
  $$('[data-cat]', el).forEach((b) => b.addEventListener('click', () => setCat(b.dataset.cat, true)));
}

function renderChips() {
  const el = $('#chips');
  if (!el) return;
  el.innerHTML = ['Semua', ...CATEGORIES].map((c) =>
    `<button data-chip="${c}" class="${state.cat === c && !state.q ? 'chip-on' : 'bg-surface hover:bg-sub'} shrink-0 rounded-lg border border-line px-4 py-1.5 text-[13px] font-semibold">${c}</button>`).join('');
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
        <span class="inline-block rounded border border-kanca-yellow bg-kanca-yellow/15 px-2 py-0.5 font-pixel text-[9px] text-kanca-orange">${s.tag}</span>
        <h2 class="mt-3 text-2xl font-extrabold leading-tight sm:text-3xl">${s.title}</h2>
        <a href="${s.href}" class="btn-pixel mt-5 inline-flex items-center gap-2 rounded-md bg-kanca-yellow px-4 py-2 font-pixel text-[11px] font-bold text-[#1E293B]">${s.cta} ▶</a>
      </div>
      <div class="ph hidden aspect-[4/3] w-[38%] rounded-lg sm:grid"><span class="ph-label">[${s.code}]</span></div>`;
    $$('[data-dot]').forEach((d, n) => d.classList.toggle('bg-kanca-green', n === i));
    $$('[data-dot]').forEach((d, n) => d.classList.toggle('bg-line', n !== i));
    $$('[data-player]').forEach((b, n) => b.classList.toggle('chip-on', n === i));
  };
  const go = (n) => { i = n; draw(); };
  $$('[data-player]').forEach((b, n) => b.addEventListener('click', () => go(n)));
  go(0);
}

/* ---------- Pembelian terakhir & cek pesanan ---------- */
function initHome() {
  const list = $('#recent-list');
  if (list) {
    list.innerHTML = RECENT_ORDERS.map((o, n) => `
      <li class="grid grid-cols-[28px_1fr_auto] items-center gap-3 border-b border-line/60 py-3 last:border-0">
        <span class="font-pixel text-[11px] text-kanca-blue">0${n + 1}</span>
        <span><span class="block text-[13px] font-bold">${o.item}</span><span class="block text-xs text-muted">${o.game}</span></span>
        <span class="font-pixel text-[10px] text-muted">${o.time}</span>
      </li>`).join('');
  }
  $('#track-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = $('#track-input').value.trim().replace(/^#/, '');
    if (v) location.href = 'invoice.html?id=' + encodeURIComponent(v);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  renderHeader(); renderFooter(); initTheme();
  initSearch(); renderChips(); renderCatalog(); initHero(); initHome();
});
