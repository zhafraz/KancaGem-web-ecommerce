// ============================================================
// effects.js - hiasan visual: latar bergerak & popup "pembelian terakhir"
// Semua efek ini hanya hiasan, halaman tetap berfungsi tanpa file ini.
// ============================================================


// ---------- Popup pembelian terakhir (hanya beranda & katalog) ----------
function startPurchaseToast() {
  if (currentPage !== 'index.html' && currentPage !== 'katalog.html') {
    return;
  }

  // Kotak popup, awalnya tersembunyi
  const box = document.createElement('div');
  box.className = 'fixed bottom-24 left-4 z-30 hidden max-w-[290px] items-center gap-3 rounded-lg border-2 border-royal bg-surface p-3 text-[13px] shadow-lg lg:bottom-6';
  box.setAttribute('role', 'status');
  document.body.appendChild(box);

  let nextOrderIndex = 0;
  let hideTimer = null;

  function hideToast() {
    clearTimeout(hideTimer);
    box.classList.add('hidden');
    box.classList.remove('flex');
  }

  function showToast() {
    // Ambil pesanan berikutnya; kembali ke awal kalau sudah habis
    const order = RECENT_ORDERS[nextOrderIndex % RECENT_ORDERS.length];
    nextOrderIndex = nextOrderIndex + 1;

    box.innerHTML = '<span class="grid h-8 w-8 shrink-0 place-items-center rounded bg-kanca-lime font-pixel text-navy">$</span>'
      + '<span class="min-w-0"><b class="block truncate">' + order.item + ' — ' + order.game + '</b>'
      + '<span class="text-xs text-muted">Baru saja dibeli · ' + order.time + '</span></span>'
      + '<button aria-label="Tutup" class="ml-1 text-muted">✕</button>';

    box.classList.remove('hidden');
    box.classList.add('flex');
    select('button', box).onclick = hideToast;

    hideTimer = setTimeout(hideToast, 6000); // hilang sendiri setelah 6 detik
  }

  // Muncul pertama kali setelah 4 detik, lalu setiap 20 detik
  setTimeout(function () {
    showToast();
    setInterval(showToast, 20000);
  }, 4000);
}


// ---------- Latar bergerak ----------

// Angka acak di antara dua batas
function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

// Gambar koin pixel (SVG). Dipakai di latar.
function coinSvg(className, style) {
  return '<svg class="' + className + '" style="' + style + '" viewBox="0 0 10 10" shape-rendering="crispEdges" aria-hidden="true">'
    + '<path fill="#B78F12" d="M3 0h4v1H3zM2 1h6v1H2zM1 2h8v1H1zM0 3h10v4H0zM1 7h8v1H1zM2 8h6v1H2zM3 9h4v1H3z"/>'
    + '<path fill="#EEC643" d="M3 1h4v1H3zM2 2h6v1H2zM1 3h8v4H1zM2 7h6v1H2zM3 8h4v1H3z"/>'
    + '<path fill="#FFF3C4" d="M3 2h2v1H3zM2 3h1v2H2z"/>'
    + '<path fill="#B78F12" d="M4 3h2v4H4z"/></svg>';
}

// Gaya untuk satu benda yang melayang naik: posisi, goyangan, durasi.
// Delay dibuat negatif supaya sejak awal benda sudah tersebar di layar.
function floatingStyle() {
  const left = randomBetween(2, 96).toFixed(1);
  const sway = Math.round(randomBetween(-50, 50));
  const duration = randomBetween(12, 26).toFixed(0);
  const delay = randomBetween(0, 26).toFixed(0);
  return 'left:' + left + '%;--sway:' + sway + 'px;--dur:' + duration + 's;--dl:-' + delay + 's';
}

function startBackground() {
  if (prefersReducedMotion()) {
    return; // pengguna meminta animasi dikurangi
  }

  const colors = ['#0D21A1', '#EEC643', '#011638', '#4B63DE'];
  const isPhone = window.innerWidth < 640;

  // 1. Bintang kecil yang berkedip
  let stars = '';
  for (let i = 0; i < 28; i++) {
    const color = colors[Math.floor(randomBetween(0, 4))];
    stars += '<i style="left:' + randomBetween(0, 100).toFixed(1) + '%;top:' + randomBetween(0, 100).toFixed(1) + '%;'
      + 'background:' + color + ';animation-delay:' + randomBetween(0, 3).toFixed(1) + 's;'
      + 'animation-duration:' + randomBetween(1.6, 3.6).toFixed(1) + 's"></i>';
  }

  // 2. Berlian & tanda plus yang melayang naik (bergantian)
  const diamondShape = function (color) {
    return '<path fill="' + color + '" d="M3 0h2v1H3zM2 1h4v1H2zM1 2h6v1H1zM2 3h4v1H2zM3 4h2v1H3zM3 5h2v1H3z"/>';
  };
  const plusShape = function (color) {
    return '<path fill="' + color + '" d="M3 0h2v3H3zM0 3h8v2H0zM3 5h2v3H3z"/>';
  };

  let floaters = '';
  const floaterCount = isPhone ? 8 : 16;
  for (let i = 0; i < floaterCount; i++) {
    const size = Math.round(randomBetween(14, 24));
    const color = colors[i % 4];
    let className = '';
    let shape = diamondShape(color);
    if (i % 2 === 1) {
      className = 'plus-fx'; // plus ikut berputar
      shape = plusShape(color);
    }
    floaters += '<svg class="' + className + '" viewBox="0 0 8 8" shape-rendering="crispEdges"'
      + ' width="' + size + '" height="' + size + '" style="' + floatingStyle() + '">' + shape + '</svg>';
  }

  // 3. Koin yang melayang sambil berputar
  let coins = '';
  const coinCount = isPhone ? 5 : 10;
  for (let i = 0; i < coinCount; i++) {
    const size = Math.round(randomBetween(18, 28));
    const style = floatingStyle() + ';--flip:' + randomBetween(1.1, 2).toFixed(1) + 's;width:' + size + 'px;height:' + size + 'px';
    coins += coinSvg('coin-fx', style);
  }

  const background = document.createElement('div');
  background.className = 'bg-fx';
  background.setAttribute('aria-hidden', 'true');
  background.innerHTML = stars + floaters + coins;
  document.body.prepend(background);
}


// ---------- Mulai ----------
document.addEventListener('DOMContentLoaded', function () {
  startPurchaseToast();
  startBackground();
});
