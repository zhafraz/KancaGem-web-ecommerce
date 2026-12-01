// ============================================================
// invoice.js - halaman Invoice / Cek Pesanan (invoice.html?id=KG-XXXXXXXX)
//
// Halaman ini punya 3 tampilan:
//   1. view-empty : tidak ada kode / kode tidak ditemukan -> form lacak + riwayat
//   2. view-order : detail invoice (QRIS, timer 15 menit, ringkasan)
//   3. pay-overlay: layar penuh "memproses" lalu "berhasil" (muncul di atas halaman)
//
// Status sebuah pesanan:
//   pending     -> menunggu dibayar        processing -> sedang diproses
//   success     -> berhasil                (expired = pending yang waktunya habis)
// ============================================================

// Kode pesanan dari alamat halaman (huruf besar, tanpa tanda #)
const orderIdFromUrl = normalizeOrderCode(new URLSearchParams(location.search).get('id') || '');

let expiryHandled = false;     // sudah menangani pesanan yang kedaluwarsa?
let processingTimer = null;    // timer layar "memproses"


// ---------- Fungsi pembantu ----------

function normalizeOrderCode(text) {
  return text.trim().toUpperCase().replace(/^#/, '');
}

function readOrders() {
  return readStorage('kg-orders', {});
}

function saveOrder(order) {
  const orders = readOrders();
  orders[order.id] = order;
  writeStorage('kg-orders', orders);
}

// Ambil pesanan terbaru dari localStorage (selalu dibaca ulang supaya tidak basi)
function getOrder() {
  return readOrders()[orderIdFromUrl];
}

// Pesanan yang belum dibayar dan waktunya sudah lewat
function isOrderExpired(order) {
  return order.status === 'pending' && Date.now() > order.expiresAt;
}

// Status yang ditampilkan: 'pending' | 'processing' | 'success' | 'expired'
function getDisplayStatus(order) {
  if (isOrderExpired(order)) {
    return 'expired';
  }
  return order.status;
}

// Nama pendek metode bayar, contoh: "QRIS", "DANA"
function getShortMethodName(order) {
  const payment = PAYMENTS.find(function (item) {
    return item.name === order.method;
  });
  if (payment) {
    return payment.short;
  }
  return 'QRIS';
}

// Satu baris "label ... nilai" di daftar detail pesanan
function buildDetailRow(label, valueHtml) {
  return '<div class="flex items-center justify-between gap-4">'
    + '<dt class="shrink-0 text-muted">' + label + '</dt>'
    + '<dd class="min-w-0 break-words text-right font-semibold">' + valueHtml + '</dd></div>';
}


// ---------- Kode QR (pola SIMULASI, bukan QRIS sungguhan) ----------
function makeQrSvg(seedText) {
  const size = 25; // kotak 25 x 25
  let seed = hashText(seedText) || 1;

  // Pembuat angka acak sederhana: seed yang sama selalu menghasilkan pola yang sama
  function nextRandom() {
    seed = seed ^ (seed << 13);
    seed = seed >>> 0;
    seed = seed ^ (seed >>> 17);
    seed = seed ^ (seed << 5);
    seed = seed >>> 0;
    return seed / 4294967296;
  }

  // Tiga pojok dikosongkan untuk "kotak penanda" QR
  function isCornerArea(x, y) {
    const topLeft = x < 8 && y < 8;
    const topRight = x >= size - 8 && y < 8;
    const bottomLeft = x < 8 && y >= size - 8;
    return topLeft || topRight || bottomLeft;
  }

  // Titik-titik hitam acak
  let dots = '';
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (isCornerArea(x, y)) {
        continue;
      }
      if (nextRandom() > 0.5) {
        dots += '<rect x="' + x + '" y="' + y + '" width="1" height="1"/>';
      }
    }
  }

  // Kotak penanda di pojok (bingkai 7x7 dengan kotak 3x3 di tengah)
  function cornerMarker(offsetX, offsetY) {
    return '<path fill-rule="evenodd" d="M' + offsetX + ' ' + offsetY + 'h7v7h-7z M' + (offsetX + 1) + ' ' + (offsetY + 1) + 'v5h5v-5z"/>'
      + '<rect x="' + (offsetX + 2) + '" y="' + (offsetY + 2) + '" width="3" height="3"/>';
  }

  const viewBoxSize = size + 2;
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -1 ' + viewBoxSize + ' ' + viewBoxSize + '" shape-rendering="crispEdges">'
    + '<rect x="-1" y="-1" width="' + viewBoxSize + '" height="' + viewBoxSize + '" fill="#fff"/>'
    + '<g fill="#141414">' + dots + cornerMarker(0, 0) + cornerMarker(size - 7, 0) + cornerMarker(0, size - 7) + '</g></svg>';
}


// ---------- Tampilan 1: kosong / tidak ditemukan ----------
function showEmptyView(missingId) {
  select('#view-empty').classList.remove('hidden');

  if (missingId) {
    select('#empty-msg').textContent = 'Pesanan ' + missingId + ' tidak ditemukan di perangkat ini. Periksa kembali kodenya.';
  }

  // Tampilkan sampai 5 pesanan terbaru di perangkat ini
  const orders = Object.values(readOrders()).sort(function (a, b) {
    return b.createdAt - a.createdAt;
  }).slice(0, 5);
  if (orders.length === 0) {
    return;
  }

  let html = '';
  orders.forEach(function (order) {
    html += `
      <li>
        <a href="invoice.html?id=${encodeURIComponent(order.id)}" class="flex items-center justify-between gap-3 py-2.5 text-[13px] hover:text-kanca-teal">
          <span>
            <b class="font-pixel text-[11px]">${escapeHtml(order.id)}</b>
            <span class="block text-xs text-muted">${escapeHtml(order.item)} · ${escapeHtml(order.game)}</span>
          </span>
          <span class="font-mono font-semibold">${rupiah(order.total)}</span>
        </a>
      </li>`;
  });
  select('#recent-orders').classList.remove('hidden');
  select('#recent-orders-list').innerHTML = html;
}


// ---------- Tampilan 2: detail invoice ----------

// Nomor e-wallet disamarkan: 081234567890 -> 0812•••••890
function maskPhone(phone) {
  if (phone.length <= 6) {
    return phone;
  }
  return phone.slice(0, 4) + '•'.repeat(phone.length - 7) + phone.slice(-3);
}

function showOrderView(order) {
  select('#view-order').classList.remove('hidden');
  document.title = 'Pesanan ' + order.id + ' - KancaGem';
  select('#crumb-id').textContent = '#' + order.id;

  // Kartu QRIS
  select('#nmid').textContent = 'ID: NMID' + String(hashText(order.id)).padStart(10, '0').slice(0, 12);
  select('#qr').innerHTML = makeQrSvg(order.id);
  select('#qr-amount').textContent = rupiah(order.total);
  if (order.fee) {
    select('#qr-note').textContent = '' + rupiah(order.fee).toUpperCase();
  } else {
    select('#qr-note').textContent = '';
  }

  let acceptedHtml = '';
  ['QRIS', 'GoPay', 'DANA', 'OVO', 'ShopeePay', 'BCA', "Livin' Mandiri", 'BRImo'].forEach(function (name) {
    acceptedHtml += '<span class="rounded border border-line bg-surface px-2 py-1 font-pixel text-[10px]">' + name + '</span>';
  });
  select('#accepts').innerHTML = acceptedHtml;

  select('#wa-btn').href = 'https://wa.me/?text=' + encodeURIComponent('Halo KancaGem, saya butuh bantuan untuk pesanan ' + order.id);

  setupCopyAndDownloadButtons(order);
  renderOrderDetails(order);

  select('#check-btn').addEventListener('click', startPayment);

  // Tombol "LIHAT STRUK" di kotak koin membuka lagi layar berhasil
  select('#coin-box').addEventListener('click', function (event) {
    if (!event.target.closest('[data-receipt]')) {
      return;
    }
    const latest = getOrder();
    if (latest && latest.status === 'success') {
      showSuccessScreen(latest, false);
    }
  });
}

// Tombol salin nomor pesanan & unduh kode QR
function setupCopyAndDownloadButtons(order) {
  select('#copy-btn').addEventListener('click', async function (event) {
    const button = event.currentTarget;
    const copied = await copyText(order.id);
    if (copied) {
      button.textContent = '✓ Tersalin';
    } else {
      button.textContent = 'Salin manual: ' + order.id;
    }
    setTimeout(function () {
      button.textContent = '⧉ Salin No. Pesanan';
    }, 1800);
  });

  select('#dl-btn').addEventListener('click', function () {
    // Buat file SVG sementara lalu "klik" tautan unduhnya
    const file = new Blob([makeQrSvg(order.id)], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'QRIS-' + order.id + '.svg';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
  });
}

// Daftar detail pesanan & rincian harga di kolom kanan
function renderOrderDetails(order) {
  // Teks dari localStorage selalu lewat escapeHtml() supaya aman
  let userIdLabel = 'User ID';
  let userIdValue = '<span class="font-pixel text-[12px] text-kanca-teal">' + escapeHtml(order.userId) + '</span>';
  if (order.zone) {
    userIdLabel = 'User ID / Zone ID';
    userIdValue += ' <span class="font-pixel text-[11px] font-normal text-muted">(' + escapeHtml(order.zone) + ')</span>';
  }

  let nickname = '-';
  if (order.nickname) {
    nickname = order.nickname;
  }

  let details = buildDetailRow('Invoice ID', '<span class="rounded bg-sub px-2 py-1 font-pixel text-[11px]">#' + escapeHtml(order.id) + '</span>')
    + buildDetailRow('Game Target', escapeHtml(order.game))
    + buildDetailRow(userIdLabel, userIdValue)
    + buildDetailRow('Nickname Akun', escapeHtml(nickname))
    + buildDetailRow('Item Dipilih', '<span class="rounded bg-kanca-teal/10 px-2 py-1 text-kanca-teal">' + escapeHtml(order.item) + '</span>')
    + buildDetailRow('Metode Pembayaran', escapeHtml(order.method));
  if (order.phone) {
    details += buildDetailRow('Nomor E-Wallet', '<span class="font-mono text-[12px]">' + escapeHtml(maskPhone(order.phone)) + '</span>');
  }
  details += buildDetailRow('Waktu Dibuat', '<span class="font-pixel text-[11px] font-normal">' + formatDate(order.createdAt, 'full') + ' WIB</span>');
  select('#detail').innerHTML = details;

  // Rincian harga
  let promoLabel = 'Diskon Promo';
  if (order.promo) {
    promoLabel += ' <span class="ml-1 rounded bg-kanca-coral/30 px-1.5 py-0.5 font-pixel text-[10px] text-kanca-ember">' + escapeHtml(order.promo) + '</span>';
  }
  let feeText = 'GRATIS';
  if (order.fee) {
    feeText = rupiah(order.fee);
  }

  select('#money').innerHTML =
    buildDetailRow('Harga Normal', '<span class="font-mono font-pixel text-[12px] font-normal">' + rupiah(order.price) + '</span>')
    + buildDetailRow(promoLabel, '<span class="font-pixel text-[12px] font-normal text-kanca-ember">-' + rupiah(order.discount) + '</span>')
    + buildDetailRow('Biaya Layanan Admin', '<span class="font-mono font-pixel text-[12px] font-normal text-kanca-teal">' + feeText + '</span>')
    + '<div class="flex items-end justify-between border-t border-dashed border-line pt-4">'
    + '<span class="font-pixel text-[10px] leading-tight text-muted">TOTAL TAGIHAN<br><span class="text-kanca-teal">TERMASUK PPN</span></span>'
    + '<span class="font-mono text-3xl font-extrabold">' + rupiah(order.total) + '</span></div>';
}


// ---------- Timer & status ----------

// Dipanggil tiap detik: memperbarui hitung mundur
function updateTimer() {
  const order = getOrder();
  if (!order) {
    return;
  }
  const timeLeft = Math.max(0, order.expiresAt - Date.now());
  const stillWaiting = order.status === 'pending' && timeLeft > 0;

  let timerText = '--:--';
  if (stillWaiting) {
    const minutes = String(Math.floor(timeLeft / 60000)).padStart(2, '0');
    const seconds = String(Math.floor((timeLeft % 60000) / 1000)).padStart(2, '0');
    timerText = minutes + ':' + seconds;
  } else if (order.status === 'pending') {
    timerText = '00:00';
  }
  select('#timer').textContent = timerText;

  // Waktu baru saja habis: kembalikan voucher & gambar ulang layar (sekali saja)
  if (order.status === 'pending' && timeLeft === 0 && !expiryHandled) {
    expiryHandled = true;
    refundExpiredVouchers();
    drawOrder(getOrder());
  }
}

// Menggambar status pesanan: langkah-langkah, label, QR, kotak koin, tombol
function drawOrder(order) {
  const status = getDisplayStatus(order);

  drawSteps(status);
  drawStatusChip(status);
  drawQrOverlay(status);
  drawCoinBox(order, status);
  drawCheckButton(status);
}

// Tiga langkah di atas: Menunggu bayar -> Diproses -> Berhasil
function drawSteps(status) {
  const steps = [
    { title: '01. MENUNGGU BAYAR', note: 'Scan QRIS tersedia' },
    { title: '02. SEDANG DIPROSES', note: 'Verifikasi server game' },
    { title: '03. TOP UP BERHASIL', note: 'Item langsung masuk' },
  ];
  // Berapa langkah yang sedang berjalan untuk tiap status
  const currentStepByStatus = { pending: 0, processing: 1, success: 3, expired: 0 };
  const currentStep = currentStepByStatus[status];

  let html = '';
  steps.forEach(function (step, index) {
    const isDone = index < currentStep;
    const isActive = index === currentStep;
    const isFailed = status === 'expired' && index === 0;

    let boxClass = 'border-line bg-sub opacity-60';
    let dotClass = 'bg-sub text-muted';
    if (isFailed) {
      boxClass = 'border-kanca-red bg-kanca-red/10';
      dotClass = 'bg-kanca-red text-white';
    } else if (isActive) {
      boxClass = 'border-kanca-teal bg-kanca-teal/10';
      dotClass = 'bg-kanca-teal text-white';
    } else if (isDone) {
      boxClass = 'border-kanca-green/40 bg-kanca-green/10';
      dotClass = 'bg-kanca-green text-white';
    }

    let dotText = index + 1;
    if (isDone) {
      dotText = '✓';
    } else if (isFailed) {
      dotText = '!';
    }

    let title = step.title;
    let note = step.note;
    if (isFailed) {
      title = '01. WAKTU HABIS';
      note = 'Buat pesanan baru';
    }

    let noteClass = 'text-muted';
    if (isActive && !isFailed) {
      noteClass = 'text-kanca-teal';
    }

    html += `
      <div class="flex items-center gap-3 rounded-lg border-2 px-3 py-2.5 ${boxClass}">
        <span class="grid h-8 w-8 shrink-0 place-items-center rounded-full font-pixel text-xs ${dotClass}">${dotText}</span>
        <span>
          <b class="block font-pixel text-[11px]">${title}</b>
          <span class="font-pixel text-[10px] ${noteClass}">${note}</span>
        </span>
      </div>`;
  });
  select('#steps').innerHTML = html;
}

// Label status kecil di kanan atas ringkasan
function drawStatusChip(status) {
  const chips = {
    pending: { text: 'LIVE_STATUS', color: 'border-kanca-green/50 bg-kanca-green/10 text-kanca-green' },
    processing: { text: 'PROCESSING', color: 'border-kanca-teal/50 bg-kanca-teal/10 text-kanca-teal' },
    success: { text: 'SUCCESS', color: 'border-kanca-green/50 bg-kanca-green/10 text-kanca-green' },
    expired: { text: 'EXPIRED', color: 'border-kanca-red/50 bg-kanca-red/10 text-kanca-red' },
  };
  const chip = chips[status];
  select('#live').textContent = chip.text;
  select('#live').className = 'rounded border px-2 py-0.5 font-pixel text-[10px] ' + chip.color;
}

// Tulisan di atas gambar QR (kedaluwarsa / lunas)
function drawQrOverlay(status) {
  const messages = {
    expired: 'KODE KEDALUWARSA',
    processing: 'PEMBAYARAN DITERIMA',
    success: 'LUNAS ✓',
  };
  const message = messages[status]; // undefined untuk status 'pending'
  const overlay = select('#qr-overlay');

  overlay.classList.toggle('hidden', !message);
  overlay.classList.toggle('grid', !!message);
  select('#qr-overlay-text').textContent = message || '';
}

// Kotak KancaKoin (isinya berbeda untuk tiap status)
function drawCoinBox(order, status) {
  const box = select('#coin-box');

  if (status === 'success') {
    const reward = order.reward || grantOrderCoins(order.id) || { total: order.coin || 0 };
    const level = getLevel();
    box.innerHTML = '<p class="font-pixel text-[10px]">+' + reward.total + ' KANCAKOIN SUDAH MASUK</p>'
      + '<p class="mt-0.5 text-muted">Saldo KancaKoin kamu sekarang <b class="text-ink">' + formatNumber(getCoins()) + '</b> koin (Level ' + level.lv + ' ' + level.name + ').</p>'
      + '<button type="button" data-receipt class="mt-2 rounded-md border border-line bg-surface px-3 py-1.5 font-pixel text-[10px] hover:bg-sub">LIHAT STRUK &amp; HADIAH</button>';
    return;
  }

  if (status === 'expired') {
    let voucherNote = '';
    if (order.voucher) {
      voucherNote = 'Voucher yang kamu pakai sudah dikembalikan ke dompet. ';
    }
    box.innerHTML = '<p class="font-pixel text-[10px]">PESANAN KEDALUWARSA</p>'
      + '<p class="mt-0.5 text-muted">' + voucherNote + 'Tidak ada koin yang diberikan untuk pesanan ini.</p>';
    return;
  }

  // pending / processing: tampilkan perkiraan koin
  let promoBonus = 0;
  if (order.bonusCoin !== undefined) {
    promoBonus = order.bonusCoin;
  } else {
    promoBonus = Math.max(0, (order.coin || 0) - Math.floor(order.total / COIN_RATE));
  }
  const estimate = estimateCoins(order.total, promoBonus);

  let levelNote = '';
  if (estimate.levelBonus) {
    levelNote = ' (termasuk bonus Level ' + estimate.level.lv + ' +' + estimate.levelBonus + ')';
  }
  box.innerHTML = '<p class="font-pixel text-[10px]">ESTIMASI +' + estimate.total + ' KANCAKOIN</p>'
    + '';
}

// Tombol "CEK STATUS PEMBAYARAN" dan catatan di bawahnya
function drawCheckButton(status) {
  const buttonTexts = {
    pending: 'CEK STATUS PEMBAYARAN ⟳',
    processing: 'SEDANG DIPROSES…',
    success: 'TOP UP BERHASIL ✓',
    expired: 'PESANAN KEDALUWARSA',
  };
  const button = select('#check-btn');
  button.disabled = status !== 'pending';
  button.textContent = buttonTexts[status];

  // Catatan kecil di bawah tombol bersifat opsional: kalau dihapus dari HTML, lewati saja
  const note = select('#check-note');
  if (note === null) {
    return;
  }
  if (status === 'expired') {
    note.innerHTML = '<a href="index.html#katalog" class="font-semibold text-kanca-teal underline">Buat pesanan baru</a>';
  } else if (status === 'success') {
    note.textContent = 'Item sudah dikirim ke akun game kamu.';
  } else if (status === 'processing') {
    note.textContent = 'Pembayaran diterima, sedang diproses…';
  } else {
    note.textContent = 'Mode simulasi: tombol ini menganggap pembayaran QRIS sudah diterima.';
  }
}


// ---------- Layar penuh (memproses & berhasil) ----------
function getOverlay() {
  return select('#pay-overlay');
}

function openOverlay() {
  getOverlay().classList.add('open');
  document.body.classList.add('pay-lock'); // cegah halaman di belakang ikut bergulir
}

function closeOverlay() {
  const overlay = getOverlay();
  overlay.classList.remove('open');
  overlay.innerHTML = '';
  document.body.classList.remove('pay-lock');
}

// Tahapan layar "memproses": nama, lama (ms), keterangan. Total 5 detik, setelah itu otomatis berhasil.
function getProcessingStages(order) {
  let nicknameNote = '';
  if (order.nickname) {
    nicknameNote = 'Nickname: ' + order.nickname;
  }
  return [
    { label: 'Pembayaran diterima', duration: 1000, note: rupiah(order.total) + ' via ' + getShortMethodName(order) },
    { label: 'Memverifikasi akun ' + order.game, duration: 1500, note: nicknameNote },
    { label: 'Mengirim item ke akun', duration: 1700, note: order.item },
    { label: 'Menambahkan KancaKoin', duration: 800, note: 'Hadiah transaksi' },
  ];
}

function getTotalProcessingTime(order) {
  let total = 0;
  getProcessingStages(order).forEach(function (stage) {
    total = total + stage.duration;
  });
  return total;
}

// Kerangka layar memproses (isinya diperbarui oleh updateProcessingScreen)
function renderProcessingScreen(order) {
  let bobClass = 'kg-bob';
  if (prefersReducedMotion()) {
    bobClass = '';
  }

  getOverlay().innerHTML = `
    <div class="pay-panel pxl-card kg-rise p-6 text-center">
      <div class="${bobClass} inline-block">${logoMark(64)}</div>
      <h2 id="pay-title" class="mt-4 font-pixel text-lg">MEMPROSES PEMBAYARAN</h2>
      <p class="mt-1 text-[13px] text-muted">Jangan tutup halaman ini. Biasanya selesai dalam beberapa detik.</p>
      <div id="pp-bar" class="pix-bar mt-5" aria-hidden="true">${'<i></i>'.repeat(12)}</div>
      <p class="mt-1 text-right font-pixel text-[10px] text-muted"><span id="pp-pct">0</span>%</p>
      <ul id="pp-stages" class="mt-3 space-y-2 text-left"></ul>
      <p class="mt-4 rounded-lg bg-sub px-3 py-2 font-pixel text-[10px] text-muted">#${escapeHtml(order.id)} · ${rupiah(order.total)}</p>
    </div>`;
}

// Memperbarui bar kemajuan & daftar tahapan. elapsed = berapa ms sudah berjalan.
function updateProcessingScreen(order, elapsed) {
  const stages = getProcessingStages(order);
  const totalTime = getTotalProcessingTime(order);
  const percent = Math.min(100, Math.round((elapsed / totalTime) * 100));

  // Bar kemajuan (12 kotak)
  const bars = selectAll('#pp-bar i');
  const filledBars = Math.round((percent / 100) * bars.length);
  bars.forEach(function (bar, index) {
    bar.classList.toggle('on', index < filledBars);
  });
  select('#pp-pct').textContent = percent;

  // Daftar tahapan: selesai (✓), sedang jalan (▮), menunggu (○)
  let html = '';
  let stageStart = 0;
  stages.forEach(function (stage) {
    const stageEnd = stageStart + stage.duration;
    let state = 'wait';
    if (elapsed >= stageEnd) {
      state = 'done';
    } else if (elapsed >= stageStart) {
      state = 'active';
    }
    stageStart = stageEnd;

    let icon = '<span class="grid h-6 w-6 shrink-0 place-items-center rounded border border-line bg-sub font-pixel text-[11px] text-muted">○</span>';
    if (state === 'done') {
      icon = '<span class="grid h-6 w-6 shrink-0 place-items-center rounded bg-kanca-green font-pixel text-[11px] text-white">✓</span>';
    } else if (state === 'active') {
      let blinkClass = 'kg-blink';
      if (prefersReducedMotion()) {
        blinkClass = '';
      }
      icon = '<span class="' + blinkClass + ' grid h-6 w-6 shrink-0 place-items-center rounded bg-kanca-teal font-pixel text-[11px] text-white">▮</span>';
    }

    let rowClass = '';
    if (state === 'wait') {
      rowClass = 'opacity-55';
    }
    let dots = '';
    if (state === 'active') {
      dots = '…';
    }
    let noteHtml = '';
    if (stage.note) {
      noteHtml = '<span class="block truncate text-[11px] text-muted">' + escapeHtml(stage.note) + '</span>';
    }

    html += '<li class="flex items-center gap-3 ' + rowClass + '">' + icon
      + '<span class="min-w-0"><b class="block text-[13px]">' + escapeHtml(stage.label) + dots + '</b>' + noteHtml + '</span></li>';
  });
  select('#pp-stages').innerHTML = html;
}

// Menjalankan layar memproses sampai selesai
function runProcessing(order) {
  renderProcessingScreen(order);
  openOverlay();
  clearInterval(processingTimer);

  const totalTime = getTotalProcessingTime(order);

  // Dipanggil tiap 0,12 detik
  function step() {
    const latest = getOrder();
    if (!latest) {
      clearInterval(processingTimer);
      return;
    }
    if (latest.status === 'success') {
      // Sudah diselesaikan di tab lain
      clearInterval(processingTimer);
      closeOverlay();
      drawOrder(latest);
      showSuccessScreen(latest, false);
      return;
    }

    const startedAt = latest.processingAt || Date.now();
    const elapsed = Date.now() - startedAt;
    updateProcessingScreen(latest, elapsed);

    if (elapsed >= totalTime) {
      clearInterval(processingTimer);
      finishOrder();
    }
  }

  processingTimer = setInterval(step, 120);
  step();
  getOverlay().focus({ preventScroll: true });
}

// Tombol CEK STATUS PEMBAYARAN (QRIS): anggap pembayaran masuk, lalu mulai memproses
function startPayment() {
  const order = getOrder();
  if (!order || order.status !== 'pending' || isOrderExpired(order)) {
    return;
  }

  const button = select('#check-btn');
  button.disabled = true;
  button.textContent = 'MENGECEK…';

  setTimeout(function () {
    const latest = getOrder();
    if (!latest || latest.status !== 'pending' || isOrderExpired(latest)) {
      drawOrder(latest || order);
      return;
    }
    latest.status = 'processing';
    latest.processingAt = Date.now();
    latest.paidAt = latest.processingAt;
    saveOrder(latest);
    drawOrder(latest);
    runProcessing(latest);
  }, 300);
}

// Pesanan selesai: tandai berhasil, beri koin (sekali saja), tampilkan layar berhasil
function finishOrder() {
  const order = getOrder();
  if (!order || order.status === 'success') {
    return;
  }
  order.status = 'success';
  order.finishedAt = Date.now();
  saveOrder(order);

  grantOrderCoins(order.id); // aman dipanggil berkali-kali, koin hanya masuk sekali

  const finished = getOrder();
  drawOrder(finished);
  showSuccessScreen(finished, true);
}


// ---------- Layar berhasil ----------

// Hujan confetti kecil (dilewati kalau animasi dikurangi)
function buildConfetti() {
  if (prefersReducedMotion()) {
    return '';
  }
  const colors = ['#0D21A1', '#EEC643', '#011638', '#4B63DE', '#F6DD83', '#1B7F52'];
  let pieces = '';
  for (let i = 0; i < 30; i++) {
    const sideways = Math.round((Math.random() - 0.5) * 220);
    const rotation = Math.round(Math.random() * 720 - 360);
    const duration = (2.2 + Math.random() * 1.6).toFixed(2);
    const delay = (Math.random() * 0.6).toFixed(2);
    pieces += '<i style="left:' + Math.round(Math.random() * 100) + '%;background:' + colors[i % colors.length]
      + ';--dx:' + sideways + 'px;--rot:' + rotation + 'deg;--d:' + duration + 's;--delay:' + delay + 's"></i>';
  }
  return '<div class="confetti" aria-hidden="true">' + pieces + '</div>';
}

// Baris kecil "label ... nilai" di kartu struk
function buildReceiptRow(label, valueHtml) {
  return '<div class="flex justify-between gap-4"><dt class="text-muted">' + label + '</dt>'
    + '<dd class="min-w-0 break-words text-right font-semibold">' + valueHtml + '</dd></div>';
}

// Baris rincian koin: "Dari pembelian ... +30"
function buildCoinRow(label, amount) {
  return '<div class="flex justify-between"><span class="text-muted">' + label + '</span><b class="font-mono">+' + amount + '</b></div>';
}

// Blok kemajuan level di kartu hadiah
function buildLevelBlock(level) {
  if (level.next === null) {
    return '<p class="mt-3 font-pixel text-[10px]">LEVEL ' + level.lv + ' ' + level.name + ' · LEVEL MAKSIMAL</p>'
      + '<p class="mt-1 text-[12px] text-muted">Bonus koin +' + Math.round(level.bonus * 100) + '% aktif di semua pembelian.</p>';
  }
  return '<div class="mt-3 flex justify-between font-pixel text-[10px]"><span>LEVEL ' + level.lv + ' ' + level.name + '</span>'
    + '<span class="text-muted">' + formatNumber(level.life) + ' / ' + formatNumber(level.next.min) + '</span></div>'
    + '<div class="mt-1.5 h-2.5 overflow-hidden rounded-full bg-kanca-coral/30"><div class="h-full rounded-full bg-kanca-coral" style="width:' + Math.round(level.progress * 100) + '%"></div></div>'
    + '<p class="mt-1.5 text-[12px] text-muted">' + formatNumber(level.remaining) + ' koin lagi menuju Level ' + level.next.lv + ' ' + level.next.name
    + ' (bonus koin +' + Math.round(level.next.bonus * 100) + '%).</p>';
}

// Kalimat tentang voucher yang bisa ditukar
function buildGoalText(goal) {
  const sentences = [];
  if (goal.best) {
    sentences.push('' + rupiah(goal.best.amount) + '.');
  }
  if (goal.upcoming) {
    sentences.push('' + formatNumber(goal.missing) + ' ' + rupiah(goal.upcoming.amount) + '.');
  }
  return sentences.join(' ');
}

// isFresh = true kalau baru saja selesai (pakai confetti & animasi hitung koin)
function showSuccessScreen(order, isFresh) {
  clearInterval(processingTimer);

  const reward = order.reward || grantOrderCoins(order.id)
    || { base: order.coin || 0, levelBonus: 0, promoBonus: 0, total: order.coin || 0 };
  const level = getLevel();
  const goal = getNextGoal();
  const topUpAgainUrl = 'topup.html?game=' + encodeURIComponent(order.slug);

  // Kelas animasi (hanya untuk pesanan yang baru selesai)
  let riseClass = '';
  let popClass = '';
  let riseDelay = '';
  let startCount = reward.total;
  let confetti = '';
  if (isFresh) {
    riseClass = 'kg-rise';
    riseDelay = 'animation-delay:.25s';
    startCount = 0;
    confetti = buildConfetti();
    if (!prefersReducedMotion()) {
      popClass = 'kg-pop';
    }
  }

  // Bagian-bagian kartu hadiah
  let levelBonusRow = '';
  if (reward.levelBonus) {
    levelBonusRow = buildCoinRow('Bonus Level ' + (reward.levelBefore || level.lv), reward.levelBonus);
  }
  let promoBonusRow = '';
  if (reward.promoBonus) {
    promoBonusRow = buildCoinRow('Bonus promo', reward.promoBonus);
  }
  let levelUpNotice = '';
  if (reward.levelUp) {
    levelUpNotice = '<p class="mt-3 rounded-lg border border-kanca-green/50 bg-kanca-green/10 px-3 py-2 font-pixel text-[11px] text-kanca-green">▲ LEVEL UP! Kamu naik ke Level ' + reward.levelAfter + '. Bonus koin makin besar.</p>';
  }
  let goalNotice = '';
  const goalText = buildGoalText(goal);
  if (goalText !== '') {
    goalNotice = '<p class="mt-3 rounded-lg bg-surface/70 px-3 py-2 text-[12px]">' + goalText + '</p>';
  }

  let zoneSuffix = '';
  let userIdLabel = 'User ID';
  if (order.zone) {
    zoneSuffix = ' (' + escapeHtml(order.zone) + ')';
    userIdLabel = 'User ID (Zone)';
  }
  const accountName = order.nickname || order.userId;

  getOverlay().innerHTML = confetti + `
    <div class="pay-panel space-y-4 py-2">

      <section class="pxl-card p-6 text-center ${riseClass}">
        <div class="${popClass} mx-auto grid h-20 w-20 place-items-center rounded-2xl bg-kanca-green font-pixel text-4xl text-white" style="box-shadow:0 4px 0 rgb(0 0 0 / .2)">✓</div>
        <p class="mt-4 font-pixel text-[10px] text-kanca-green">PEMBAYARAN BERHASIL</p>
        <h2 id="pay-title" class="mt-1 font-pixel text-xl">TOP UP BERHASIL!</h2>
        <p class="mt-2 text-[13px] text-muted"><b class="text-ink">${escapeHtml(order.item)}</b> sudah dikirim ke akun <b class="text-ink">${escapeHtml(accountName)}</b> di ${escapeHtml(order.game)}.</p>
        <dl class="mt-4 space-y-1.5 rounded-lg border border-dashed border-line bg-sub p-3 text-left text-[12px]">
          ${buildReceiptRow('Invoice', '<span class="font-pixel text-[11px]">#' + escapeHtml(order.id) + '</span>')}
          ${buildReceiptRow(userIdLabel, escapeHtml(order.userId) + zoneSuffix)}
          ${buildReceiptRow('Item', escapeHtml(order.item))}
          ${buildReceiptRow('Metode', escapeHtml(getShortMethodName(order)))}
          ${buildReceiptRow('Total dibayar', '<span class="font-mono">' + rupiah(order.total) + '</span>')}
          ${buildReceiptRow('Selesai', formatDate(order.finishedAt || Date.now(), 'full') + ' WIB')}
        </dl>
      </section>

      <section class="pxl-card grad-soft border-kanca-coral/70 p-5 ${riseClass}" style="${riseDelay}">
        <div class="flex items-center justify-between gap-2">
          <p class="font-pixel text-[11px] text-kanca-ember">HADIAH KANCAKOIN</p>
          <span class="rounded border border-kanca-coral bg-kanca-coral/30 px-2 py-0.5 font-pixel text-[10px]">LEVEL ${level.lv}</span>
        </div>
        <p class="mt-2 flex items-baseline gap-2"><span class="font-pixel text-4xl">+<span id="sc-count">${startCount}</span></span><span class="font-pixel text-[11px] text-kanca-ember">KOIN</span></p>
        <div class="mt-3 space-y-1 border-t border-line pt-3 text-[12px]">
          ${buildCoinRow('Dari pembelian', reward.base)}
          ${levelBonusRow}
          ${promoBonusRow}
          <div class="flex justify-between border-t border-dashed border-line pt-1.5"><span class="text-muted">Saldo sekarang</span><b class="font-mono">${formatNumber(getCoins())} koin</b></div>
        </div>
        ${levelUpNotice}
        ${buildLevelBlock(level)}
        ${goalNotice}
      </section>

      <div class="grid grid-cols-2 gap-2">
        <a href="promo.html#kancakoin" class="btn-pixel flex h-11 items-center justify-center rounded-lg border border-line bg-surface font-pixel text-[11px] font-bold hover:bg-sub">TUKAR KOIN</a>
        <a href="${topUpAgainUrl}" class="btn-pixel flex h-11 items-center justify-center rounded-lg bg-kanca-coral font-pixel text-[11px] font-bold text-navy">TOP UP LAGI</a>
      </div>
      <button id="sc-close" type="button" class="h-11 w-full rounded-lg border border-line bg-surface font-pixel text-[11px] hover:bg-sub">LIHAT INVOICE</button>
    </div>`;

  openOverlay();
  select('#sc-close').addEventListener('click', closeOverlay);
  select('#sc-close').focus({ preventScroll: true });
  getOverlay().scrollTop = 0;

  if (isFresh) {
    animateCoinCounter(reward.total);
  }
}

// Angka koin "berhitung naik" dari 0 sampai total dalam 0,9 detik
function animateCoinCounter(totalCoins) {
  const counter = select('#sc-count');

  if (totalCoins <= 0 || prefersReducedMotion()) {
    counter.textContent = totalCoins;
    return;
  }

  const startTime = performance.now();
  const duration = 900;

  function frame(now) {
    const progress = Math.min(1, (now - startTime) / duration);
    const eased = 1 - Math.pow(1 - progress, 3); // melambat di akhir
    if (counter.isConnected) {
      counter.textContent = Math.round(totalCoins * eased);
    }
    if (progress < 1) {
      requestAnimationFrame(frame);
    }
  }
  requestAnimationFrame(frame);
}


// ---------- Mulai ----------
function startInvoicePage() {
  // Form lacak (ada di dua tampilan)
  selectAll('.track-form').forEach(function (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      const code = normalizeOrderCode(select('.track-input', form).value);
      if (code !== '') {
        location.href = 'invoice.html?id=' + encodeURIComponent(code);
      }
    });
  });

  // Tutup layar berhasil dengan tombol Escape atau klik di luar kartu.
  // (Layar "memproses" tidak bisa ditutup: tombol #sc-close belum ada.)
  document.addEventListener('keydown', function (event) {
    const isOpen = getOverlay().classList.contains('open');
    if (event.key === 'Escape' && isOpen && select('#sc-close')) {
      closeOverlay();
    }
  });
  getOverlay().addEventListener('click', function (event) {
    if (event.target === getOverlay() && select('#sc-close')) {
      closeOverlay();
    }
  });

  let order = undefined;
  if (orderIdFromUrl !== '') {
    order = getOrder();
  }
  if (!order) {
    showEmptyView(orderIdFromUrl);
    return;
  }

  showOrderView(order);
  updateTimer();
  drawOrder(getOrder());
  setInterval(updateTimer, 1000);

  // Halaman dimuat ulang saat sedang memproses: lanjutkan dari tahap terakhir
  if (order.status === 'processing') {
    if (!order.processingAt) {
      order.processingAt = Date.now();
      saveOrder(order);
    }
    runProcessing(order);
  }
}

startInvoicePage();
