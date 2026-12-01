let currentPage = location.pathname.split('/').pop();
if (currentPage === '') {
  currentPage = 'index.html';
}


// ---------- Ikon ----------
// Semua ikon adalah SVG bergaya garis. makeIcon() membungkus isi gambar
// (path/lingkaran) dengan tag <svg> yang sama supaya ukuran & gayanya seragam.
function makeIcon(shapes) {
  return '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor"'
    + ' stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
    + shapes + '</svg>';
}

const ICON = {
  home: makeIcon('<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'),
  grid: makeIcon('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>'),
  gamepad: makeIcon('<path d="M6 12h4M8 10v4"/><circle cx="15" cy="13" r="1"/><circle cx="18" cy="11" r="1"/><path d="M17.3 5H6.7a4 4 0 0 0-3.9 3.2L2 15a3 3 0 0 0 5.2 2L8 16h8l.8 1a3 3 0 0 0 5.2-2l-.8-6.8A4 4 0 0 0 17.3 5z"/>'),
  receipt: makeIcon('<path d="M4 2v20l3-2 2 2 3-2 3 2 2-2 3 2V2l-3 2-2-2-3 2-3-2-2 2z"/><path d="M8 9h8M8 13h6"/>'),
  user: makeIcon('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
  search: makeIcon('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
  star: makeIcon('<path d="m12 2 3 6.5 7 .9-5.1 4.8 1.3 7-6.2-3.5-6.2 3.5 1.3-7L2 9.4l7-.9z"/>'),
  trophy: makeIcon('<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>'),
  zap: makeIcon('<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'),
  play: makeIcon('<circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4z"/>'),
  shield: makeIcon('<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>'),
  gift: makeIcon('<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>'),
  send: makeIcon('<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>'),
  help: makeIcon('<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 1-1 1.7M12 17h.01"/>'),
  file: makeIcon('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>'),
  chart: makeIcon('<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>'),
  target: makeIcon('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>'),
  spin: makeIcon('<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>'),
  db: makeIcon('<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>'),
  calendar: makeIcon('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>'),
  menu: makeIcon('<path d="M4 6h16M4 12h16M4 18h16"/>'),
  lock: makeIcon('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
  chat: makeIcon('<path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 20.5l1.7-5.3A8.4 8.4 0 1 1 21 11.5z"/>'),
};

// Elemen dengan atribut data-ico="nama" otomatis diisi ikon bernama itu.
// Contoh HTML:  <span data-ico="trophy"></span>
function fillIcons(parent) {
  selectAll('[data-ico]', parent).forEach(function (element) {
    element.innerHTML = ICON[element.dataset.ico] || '';
  });
}


// ---------- Logo ----------
// Gambar logo diambil dari BRAND.logo (data.js).
function logoMark(size) {
  if (size === undefined) {
    size = 36;
  }
  return '<img src="' + BRAND.logo + '" alt="Logo ' + BRAND.name + '"'
    + ' width="' + size + '" height="' + size + '" class="logo-img"'
    + ' style="width:' + size + 'px;height:' + size + 'px" />';
}

// Kalau file logo gagal dimuat, ganti dengan kotak bertulisan "KG".
document.addEventListener('error', function (event) {
  const broken = event.target;
  const isLogo = broken && broken.classList && broken.classList.contains('logo-img');
  if (!isLogo) {
    return;
  }
  const size = broken.getAttribute('width') || 36;
  const fontSize = Math.round(size * 0.42);
  broken.outerHTML = '<span class="logo-fallback"'
    + ' style="width:' + size + 'px;height:' + size + 'px;font-size:' + fontSize + 'px">KG</span>';
}, true);

// Isi semua elemen data-logo="ukuran" dengan logo
function fillLogos() {
  selectAll('[data-logo]').forEach(function (element) {
    const size = Number(element.dataset.logo) || 36;
    element.innerHTML = logoMark(size);
  });
}


// ---------- Chip saldo KancaKoin di header ----------
function refreshCoinChip() {
  selectAll('[data-coin-chip]').forEach(function (chip) {
    const level = getLevel();
    select('[data-coin-num]', chip).textContent = formatNumber(getCoins());
    chip.title = 'KancaKoin kamu · Level ' + level.lv + ' ' + level.name;
  });
}


// ---------- Data menu ----------
const NAV_ITEMS = [
  { href: 'index.html', label: 'Beranda', icon: ICON.home },
  { href: 'katalog.html', label: 'Semua Game', icon: ICON.grid },
  { href: 'invoice.html', label: 'Cek Pesanan', icon: ICON.search },
  { href: 'referral.html', label: 'Referral', icon: ICON.star },
  { href: 'akun.html', label: 'Akun', icon: ICON.user },
];

// Pengguna yang sedang masuk (null kalau belum masuk). Dipakai halaman referral.
const USER = readStorage('kg-user', null);

// Kelas Tailwind untuk tautan menu di header
const NAV_LINK_BASE = 'whitespace-nowrap rounded px-3 py-2 text-[13px] font-bold shadow-pixel';
const NAV_LINK_ACTIVE = 'border-2 border-kanca-teal bg-kanca-teal/20 text-kanca-teal';
const NAV_LINK_IDLE = 'border-2 border-line bg-sub hover:border-kanca-teal';

// Apakah tautan menu ini milik halaman yang sedang dibuka?
function isActiveNavItem(item) {
  if (item.href === currentPage) {
    return true;
  }
  if (currentPage === 'topup.html' && item.label === 'Semua Game') {
    return true; // halaman top up dianggap bagian dari "Semua Game"
  }
  return false;
}

// Membuat semua tautan menu. extraClass dipakai untuk membedakan menu desktop & mobile.
function buildNavLinks(extraClass) {
  let html = '';
  NAV_ITEMS.forEach(function (item) {
    let stateClass = NAV_LINK_IDLE;
    if (isActiveNavItem(item)) {
      stateClass = NAV_LINK_ACTIVE;
    }
    html += '<a href="' + item.href + '" class="' + extraClass + ' ' + stateClass + ' ' + NAV_LINK_BASE + '">'
      + '<span class="inline-flex items-center gap-1.5">' + item.icon + item.label + '</span></a>';
  });
  return html;
}


// ---------- Header & banner berjalan ----------

// Satu potong teks pengumuman. Diulang 3x supaya animasi berjalan tampak tak terputus.
function buildTicker() {
  const oneMessage = '<p class="shrink-0 whitespace-nowrap px-8">'
    + '<span class="mr-2 rounded bg-navy px-1.5 py-0.5 align-middle font-pixel text-[10px] text-kanca-lime">INFO</span>'
    + 'BONUS STAGE! Ketik kode <a href="promo.html" class="font-bold underline">' + PROMO.code + '</a>'
    + ' di halaman bayar, hemat ' + PROMO.percent + '% semua game.</p>';
  return oneMessage.repeat(3);
}

function renderHeader() {
  const container = select('#site-header');
  if (container === null) {
    return;
  }
  const ticker = buildTicker();

  container.innerHTML = `
    <header class="blue-zone sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur">

      <div class="mx-auto flex h-[72px] max-w-page items-center gap-3 px-5 sm:px-10">
        <a href="index.html" class="flex shrink-0 items-center gap-2">
          <span class="rounded border-2 border-kanca-teal p-0.5">${logoMark(32)}</span>
          <span class="leading-none">
            <span class="block font-ps text-[12px]">${BRAND.name}</span>
            <span class="mt-1.5 block text-[12px] text-muted">${BRAND.tagline}</span>
          </span>
        </a>

        <nav class="ml-4 hidden items-center gap-2 xl:flex">${buildNavLinks('')}</nav>

        <a href="katalog.html" class="ml-auto hidden flex-col items-center rounded border-2 border-line bg-sub px-3 py-1 text-[11px] font-bold shadow-pixel hover:border-kanca-teal xl:flex">${ICON.search}Cari</a>

        <div class="ml-auto flex items-center gap-2 xl:ml-0">
          <a href="promo.html#kancakoin" data-coin-chip class="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-sub px-2.5 font-pixel text-[12px] hover:bg-line/40">
            <span class="h-2.5 w-2.5 rounded-sm bg-kanca-coral"></span>
            <b data-coin-num>0</b>
            <span class="sr-only"> KancaKoin</span>
          </a>
          <button id="menu-toggle" aria-label="Menu" aria-expanded="false" class="grid h-9 w-9 place-items-center rounded-lg border border-line bg-sub xl:hidden">${ICON.menu}</button>
        </div>
      </div>

      <nav id="mobile-menu" class="hidden max-h-[75vh] flex-col gap-1 overflow-y-auto border-t border-line px-4 py-3 xl:hidden">
        <label class="mb-1 flex h-10 items-center gap-2 rounded-lg border border-line bg-sub px-3 text-muted">
          <svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
          <input data-search type="search" placeholder="Cari judul game" class="w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted" />
        </label>
        ${buildNavLinks('block py-2.5')}
        <a href="bantuan.html" class="block px-3 py-2.5 text-[13px] font-semibold">Pusat Bantuan</a>
      </nav>
    </header>

    <div class="overflow-hidden border-b border-navy/40 bg-kanca-lime font-bold text-navy" role="region" aria-label="Pengumuman">
      <div class="kg-marquee py-2.5 text-[13px] sm:text-sm">${ticker}${ticker}</div>
    </div>`;
}

// Tombol hamburger: buka / tutup menu di ponsel
function initMenuToggle() {
  const button = select('#menu-toggle');
  if (button === null) {
    return;
  }
  button.addEventListener('click', function () {
    const menu = select('#mobile-menu');
    menu.classList.toggle('hidden');
    menu.classList.toggle('flex');

    const isOpen = !menu.classList.contains('hidden');
    button.setAttribute('aria-expanded', String(isOpen));
  });
}


// ---------- Menu bawah (hanya di ponsel/tablet) ----------
function renderBottomNav() {
  if (currentPage === 'topup.html') {
    return; // halaman top up sudah punya bar total sendiri di bawah
  }

  const items = [
    { href: 'index.html', label: 'Beranda', icon: ICON.home },
    { href: 'katalog.html', label: 'Katalog', icon: ICON.grid },
    { href: 'invoice.html', label: 'Pesanan', icon: ICON.receipt },
    { href: 'akun.html', label: 'Akun', icon: ICON.user },
    { href: 'index.html#katalog', label: 'BELI', icon: ICON.gamepad },
  ];

  let html = '';
  items.forEach(function (item) {
    let color = 'text-muted';
    if (item.label === 'BELI') {
      color = 'bg-kanca-coral font-bold text-navy';    // tombol utama disorot
    } else if (item.href === currentPage) {
      color = 'bg-kanca-coral/15 text-kanca-ember';    // halaman aktif
    }
    html += '<a href="' + item.href + '" class="flex flex-col items-center gap-0.5 py-2 ' + color + '">'
      + '<span class="text-xl leading-none">' + item.icon + '</span>'
      + '<span class="font-pixel text-[10px]">' + item.label + '</span></a>';
  });

  const nav = document.createElement('nav');
  nav.id = 'bottom-nav';
  nav.setAttribute('aria-label', 'Menu utama');
  nav.className = 'blue-zone fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t-2 border-line bg-surface/95 backdrop-blur lg:hidden';
  nav.innerHTML = html;

  document.body.classList.add('has-bn'); // beri ruang di bawah halaman agar tidak tertutup
  document.body.appendChild(nav);
}


// ---------- Footer ----------

// Satu kolom tautan di footer. links = daftar { label, href, icon }
function buildFooterColumn(title, links) {
  let items = '';
  links.forEach(function (link) {
    items += '<li><a href="' + link.href + '" class="inline-flex items-center gap-2.5 underline decoration-line underline-offset-4 hover:text-kanca-teal">'
      + '<span class="text-muted">' + ICON[link.icon] + '</span>' + link.label + '</a></li>';
  });
  return '<div>'
    + '<h4 class="mb-5 font-ps text-[10px] tracking-widest text-muted">' + title + '</h4>'
    + '<ul class="space-y-4 text-[14px]">' + items + '</ul></div>';
}

// Lencana metode bayar: logo kecil + nama. Kalau id kosong / tidak ada logonya, hanya nama.
function buildPaymentChip(label, paymentId, chipClass) {
  const payment = PAYMENTS.find(function (item) {
    return item.id === paymentId;
  });
  let logoHtml = '';
  if (payment) {
    logoHtml = '<span class="grid h-5 w-5 shrink-0 place-items-center overflow-hidden rounded bg-white text-[8px] text-navy">' + paymentLogoHtml(payment) + '</span>';
  }
  return '<span class="inline-flex items-center gap-2 ' + chipClass + '">' + logoHtml + label + '</span>';
}

function renderFooter() {
  const container = select('#site-footer');
  if (container === null) {
    return;
  }

  const socialButtonClass = 'inline-flex items-center gap-2 rounded border-2 border-line bg-sub px-4 py-2.5 text-[14px] font-bold shadow-pixel-lg hover:border-kanca-teal';

  const columnExplore = buildFooterColumn('JELAJAH', [
    { label: 'Beranda', href: 'index.html', icon: 'home' },
    { label: 'Semua game', href: 'katalog.html', icon: 'grid' },
    { label: 'Promo & KancaKoin', href: 'promo.html', icon: 'zap' },
    { label: 'Referral', href: 'referral.html', icon: 'gift' },
  ]);
  const columnOrders = buildFooterColumn('PESANAN & AKUN', [
    { label: 'Cek pesanan', href: 'invoice.html', icon: 'receipt' },
    { label: 'Akun', href: 'akun.html', icon: 'user' },
    { label: 'WhatsApp', href: 'https://wa.me/', icon: 'chat' },
    { label: 'Telegram', href: 'https://t.me/', icon: 'send' },
  ]);
  const columnTools = buildFooterColumn('ALAT PEMAIN', [
    { label: 'Kalkulator winrate', href: 'alat.html#winrate', icon: 'chart' },
    { label: 'Kalkulator K/D & Booyah', href: 'alat.html#kd', icon: 'target' },
    { label: 'Kalkulator spin & event', href: 'alat.html#spin', icon: 'spin' },
    { label: 'Kalkulator nominal', href: 'alat.html#nominal', icon: 'db' },
    { label: 'Kalkulator langganan', href: 'alat.html#langganan', icon: 'calendar' },
  ]);
  const columnRules = buildFooterColumn('KETENTUAN', [
    { label: 'Pusat bantuan', href: 'bantuan.html', icon: 'help' },
    { label: 'Syarat & ketentuan', href: 'tentang.html#syarat', icon: 'file' },
    { label: 'Kebijakan privasi', href: 'tentang.html#privasi', icon: 'shield' },
  ]);

  let paymentBadges = '';
  [
    { label: 'QRIS', id: 'qris' },
    { label: 'DANA', id: 'dana' },
    { label: 'GoPay', id: 'gopay' },
    { label: 'OVO', id: 'ovo' },
    { label: 'ShopeePay', id: 'shopeepay' },
    { label: 'M-banking', id: '' },
  ].forEach(function (item) {
    paymentBadges += buildPaymentChip(item.label, item.id, 'rounded border-2 border-line bg-sub px-3 py-1.5 text-[13px] font-bold shadow-pixel');
  });

  container.innerHTML = `
    <footer class="blue-zone footer-blur mt-20 border-t-4 border-navy/60 pb-10 pt-14">
      <div class="mx-auto max-w-page px-5 sm:px-10">

        <div class="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:grid-cols-[1.3fr_repeat(4,1fr)]">
          <div class="col-span-2 sm:col-span-3 lg:col-span-1">
            <p class="font-ps text-[11px] text-kanca-teal">CREDITS</p>
            <div class="mt-4 flex items-center gap-3">${logoMark(36)}<p class="text-xl font-bold">KancaGem</p></div>
            <p class="mt-3 max-w-[260px] text-[14px] text-kanca-teal/90">Masukkan koin, diamond meluncur instan. Solusi top-up arcade terpercaya se-Indonesia.</p>
            <div class="mt-5 flex flex-wrap gap-3">
              <a href="https://wa.me/" target="_blank" rel="noopener" class="${socialButtonClass}">${ICON.chat} WhatsApp</a>
              <a href="https://t.me/" target="_blank" rel="noopener" class="${socialButtonClass}">${ICON.send} Telegram</a>
            </div>
          </div>
          ${columnExplore}
          ${columnOrders}
          ${columnTools}
          ${columnRules}
        </div>

        <div class="mt-12 border-t-2 border-dashed border-line pt-6">
          <p class="font-ps text-[10px] tracking-widest text-muted">BAYAR PAKAI</p>
          <div class="mt-4 flex flex-wrap gap-3">${paymentBadges}</div>
        </div>

        <p class="mt-8 text-center text-[13px] text-muted">© ${new Date().getFullYear()} KancaGem. Top Up Games. PTIK 25</p>
      </div>
    </footer>`;
}


// ---------- Tombol WhatsApp melayang ----------
function renderFloatingWhatsApp() {
  if (currentPage === 'topup.html') {
    return; // di halaman top up ada bar total di bawah, tombol ini akan menutupinya
  }
  const link = document.createElement('a');
  link.href = 'https://wa.me/';
  link.target = '_blank';
  link.rel = 'noopener';
  link.setAttribute('aria-label', 'Chat WhatsApp, tanya penjual langsung');
  link.className = 'btn-pixel fixed bottom-24 right-4 z-30 flex items-center gap-2 rounded-full border-2 border-white/80 bg-[#16A34A] p-1.5 text-[13px] text-white shadow-lg sm:pr-4 lg:bottom-6';
  link.innerHTML = '<span class="grid h-9 w-9 place-items-center rounded-full bg-white/20">' + ICON.chat + '</span>'
    + '<span class="hidden text-left leading-tight sm:block"><b class="block">Chat WhatsApp</b>'
    + '<span class="text-[11px] text-white/90">Tanya penjual langsung</span></span>';
  document.body.appendChild(link);
}


// ---------- Pembersihan data lama ----------
// Fitur "Produk & Jasa" sudah dihapus. Buang sisa pesanannya dari localStorage (sekali jalan).
function removeOldOrders() {
  const orders = readStorage('kg-orders', {});
  let changed = false;

  Object.keys(orders).forEach(function (orderId) {
    const order = orders[orderId];
    const isOld = order && (order.manual || order.game === 'Produk & Jasa');
    if (isOld) {
      delete orders[orderId];
      changed = true;
    }
  });

  if (changed) {
    writeStorage('kg-orders', orders);
  }
}


// ---------- Mulai ----------
function startLayout() {
  renderHeader();
  renderFooter();
  fillIcons();
  renderBottomNav();
  renderFloatingWhatsApp();
  initMenuToggle();
  fillLogos();
  refreshCoinChip();
  window.addEventListener('kg-reward', refreshCoinChip); // saldo berubah -> chip ikut berubah
}

removeOldOrders();
document.addEventListener('DOMContentLoaded', startLayout);
