// ============================================================
// topup.js - halaman Top Up (topup.html?game=<slug>)
//
// Alurnya:
//   1. Isi ID akun  -> nickname dicek (simulasi)
//   2. Pilih nominal
//   3. Pilih metode bayar
//   4. Ringkasan di kanan dihitung ulang setiap ada perubahan
//   5. Klik BAYAR -> pesanan disimpan di localStorage -> pindah ke invoice.html
//
// Semua pilihan pengguna disimpan di satu objek: topupState.
// Setiap kali topupState berubah, renderAll() menggambar ulang layarnya.
// ============================================================

// ---------- Data halaman ini ----------
let game = null;            // game yang dibuka (objek dari GAMES)
let gameForm = {};          // aturan form akun game ini (GAME_FORMS)
let products = {};          // { 'Nama Tab': [item, item, ...] }
let tabNames = [];          // daftar nama tab nominal
let gameTitle = '';         // nama panjang untuk judul halaman

let uidInput = null;        // kolom User ID
let zoneInput = null;       // kolom Zone ID / Server (bisa null kalau game tidak butuh)

// Pilihan pengguna saat ini
const topupState = {
  tab: '',            // tab nominal yang terbuka
  item: null,         // nominal yang dipilih (objek item) atau null
  payId: 'qris',      // id metode bayar yang dipilih
  promoCode: '',      // kode promo yang sedang dipakai ('' = tidak ada)
  voucherId: '',      // id voucher yang dipilih ('' = tidak ada)
  verified: false,    // apakah ID akun sudah "terverifikasi"
  nickname: '',       // nickname hasil verifikasi
  phone: '',          // nomor e-wallet (untuk GoPay, DANA, OVO, ShopeePay)
  checkCounter: 0,    // penanda agar hasil cek lama tidak menimpa hasil cek baru
};


// ---------- Kelas Tailwind yang dipakai berulang ----------
const ZONE_FIELD_CLASS = 'mt-2 h-11 w-full rounded-lg border-2 border-line bg-sub px-3 font-mono text-[12px] outline-none focus:border-kanca-coral';

const ITEM_BASE_CLASS = 'relative rounded-lg border-2 p-3 text-left transition';
const ITEM_SELECTED_CLASS = 'border-kanca-coral bg-kanca-coral/20 shadow-pixel-ink';
const ITEM_IDLE_CLASS = 'border-transparent bg-sub hover:border-line';

const PAY_BASE_CLASS = 'flex w-full items-center gap-3 rounded-lg border-2 p-3 text-left transition sm:gap-4';
const PAY_SELECTED_CLASS = 'border-kanca-teal/70 bg-kanca-teal/10 shadow-pixel-ink';
const PAY_IDLE_CLASS = 'border-transparent bg-sub hover:border-line';

const VERIFY_BASE_CLASS = 'mt-3 rounded-lg px-3 py-2.5 text-[13px] ';
const VERIFY_STATE_CLASS = {
  idle: 'bg-sub text-muted',
  busy: 'bg-sub text-muted',
  ok: 'bg-kanca-teal/10 text-ink',
  err: 'bg-kanca-red/10 text-kanca-red',
};

const PROMO_OK_CLASS = 'mt-1.5 flex justify-between rounded bg-kanca-coral/30 px-3 py-1.5 font-pixel text-[10px]';
const PROMO_ERROR_CLASS = 'mt-1.5 rounded bg-kanca-red/10 px-3 py-1.5 font-pixel text-[10px] text-kanca-red';


// ---------- Fungsi pembantu perhitungan ----------

// Cari metode pembayaran berdasarkan id-nya
function findPayment(paymentId) {
  return PAYMENTS.find(function (payment) {
    return payment.id === paymentId;
  });
}

// Hasil pengecekan kode promo untuk nominal yang dipilih (null kalau belum ada kode / item)
function getPromoResult() {
  if (topupState.promoCode === '' || topupState.item === null) {
    return null;
  }
  return calcPromo(topupState.promoCode, game.slug, topupState.item.price);
}

// Potongan harga dari kode promo (0 kalau tidak ada / tidak valid)
function getPromoDiscount() {
  const result = getPromoResult();
  if (result !== null && result.ok) {
    return result.discount;
  }
  return 0;
}

// Koin bonus dari kode promo
function getPromoBonusCoin() {
  const result = getPromoResult();
  if (result !== null && result.ok) {
    return result.bonusCoin;
  }
  return 0;
}

// Potongan dari voucher yang dipilih. Voucher hanya berlaku kalau harga >= minimal transaksinya.
function getVoucherDiscount() {
  const voucher = getVouchers().find(function (item) {
    return item.id === topupState.voucherId;
  });
  if (voucher === undefined || topupState.item === null) {
    return 0;
  }
  if (topupState.item.price < voucher.min) {
    return 0;
  }
  return voucher.amount;
}

// Total potongan (promo + voucher), tidak boleh melebihi harga barang
function getTotalDiscount() {
  if (topupState.item === null) {
    return 0;
  }
  const discount = getPromoDiscount() + getVoucherDiscount();
  return Math.min(topupState.item.price, discount);
}

// Format angka bertanda: -152 -> "-Rp 152"
function formatSignedRupiah(number) {
  if (number < 0) {
    return '-' + rupiah(Math.abs(number));
  }
  return rupiah(Math.abs(number)); // Math.abs juga mengubah "-0" menjadi "0"
}


// ---------- Bagian atas halaman: judul & breadcrumb ----------
function buildInfoBadge(icon, colorClass, text) {
  return `
    <span class="flex min-h-[52px] flex-1 items-center justify-center gap-3 rounded-md border-2 border-line bg-sub px-4 py-2 font-pixel text-[13px] font-semibold tracking-wide shadow-pixel sm:flex-none">
      <span class="grid h-9 w-9 shrink-0 place-items-center rounded ${colorClass} [&_.ico]:h-5 [&_.ico]:w-5">${icon}</span>
      <span class="leading-tight">${text}</span>
    </span>`;
}

function renderGameHeader() {
  document.title = 'Top Up ' + game.name + ' - KancaGem';

  select('#crumb').innerHTML = '<a href="index.html" class="hover:text-ink">← Beranda</a> / '
    + '<a href="index.html#katalog" class="hover:text-ink">Semua Game</a> / '
    + '<b class="text-ink">' + gameTitle + '</b>';

  const badges = buildInfoBadge(ICON.zap, 'bg-kanca-lime text-navy', 'PROSES 1-3 MENIT')
    + buildInfoBadge(ICON.lock, 'bg-royal-deep text-white', 'TANPA PASSWORD')
    + buildInfoBadge(ICON.shield, 'bg-kanca-coral text-navy', 'GARANSI RESMI');

  select('#game-head').innerHTML = `
    <div class="ph relative h-16 w-16 shrink-0 overflow-hidden rounded-lg"><span class="ph-label">[${game.code}]</span>${coverImg(game)}</div>
    <div class="min-w-0 flex-1">
      <h1 class="font-pixel text-xl font-extrabold sm:text-2xl">${gameTitle}</h1>
      <p class="text-xs text-muted">${game.dev}</p>
    </div>
    <div class="flex w-full flex-wrap items-center gap-3 sm:ml-auto sm:w-auto sm:justify-end">${badges}</div>`;

  select('#s-game').textContent = game.name;
}


// ---------- Tahap 1: data akun ----------

// Membuat kolom Zone ID / pilihan Server sesuai aturan game
function setupAccountFields() {
  const wrapper = select('#zone-wrap');

  if (gameForm.zone) {
    // Game dengan Zone ID (contoh: Mobile Legends)
    wrapper.innerHTML = '<label for="zone" class="font-pixel text-[10px] text-muted">SERVER / ZONE ID</label>'
      + '<input id="zone" maxlength="10" autocomplete="off" placeholder="Bebas, contoh: ' + (gameForm.zoneHint || '2024') + '" class="' + ZONE_FIELD_CLASS + '" />';
  } else if (gameForm.server) {
    // Game dengan pilihan server (contoh: Genshin Impact)
    let options = '';
    gameForm.server.forEach(function (serverName) {
      options += '<option>' + serverName + '</option>';
    });
    wrapper.innerHTML = '<label for="zone" class="font-pixel text-[10px] text-muted">SERVER</label>'
      + '<select id="zone" class="' + ZONE_FIELD_CLASS + '">' + options + '</select>';
  } else {
    // Game yang hanya butuh User ID: hapus kolom kedua
    wrapper.remove();
    select('#account-fields').classList.remove('sm:grid-cols-[1.5fr_1fr]');
  }

  uidInput = select('#uid');
  zoneInput = select('#zone'); // null kalau kolomnya dihapus

  if (gameForm.zone) {
    select('#hint').textContent = '';
    select('#help-1').textContent = 'Pastikan User ID dan Zone ID sudah tepat sesuai di aplikasi.';
  } else {
    // select('#hint').textContent = '*Mode demo: isi ID game bebas, nama akun tetap muncul otomatis.';
    select('#help-1').textContent = 'Pastikan User ID sudah tepat sesuai di aplikasi.';
  }

  uidInput.addEventListener('input', checkAccount);
  if (zoneInput !== null) {
    zoneInput.addEventListener('input', checkAccount);
  }
}

// Menampilkan kotak status verifikasi. kind: 'idle' | 'busy' | 'ok' | 'err'
function showVerifyMessage(kind, html) {
  const box = select('#verify');
  box.className = VERIFY_BASE_CLASS + VERIFY_STATE_CLASS[kind];
  box.innerHTML = html;
}

// Dipanggil setiap kali ID / Zone / Server berubah
function checkAccount() {
  const userId = uidInput.value.trim();
  let zoneValue = '';
  if (zoneInput !== null) {
    zoneValue = zoneInput.value.trim();
  }

  topupState.verified = false;
  topupState.nickname = '';
  topupState.checkCounter = topupState.checkCounter + 1;
  const thisCheck = topupState.checkCounter;

  if (userId === '') {
    showVerifyMessage('idle', 'Isi ID akun (bebas) untuk dicek otomatis.');
  } else {
    showVerifyMessage('busy', 'Memeriksa akun…');

    // Simulasi menunggu server selama 0,6 detik
    setTimeout(function () {
      if (thisCheck !== topupState.checkCounter) {
        return; // pengguna sudah mengetik lagi, abaikan hasil lama
      }

      // Nickname dipilih dari daftar, berdasarkan jumlah kode huruf ID
      let sum = 0;
      for (const character of userId) {
        sum = sum + character.charCodeAt(0);
      }
      topupState.nickname = NICKNAMES[sum % NICKNAMES.length];
      topupState.verified = true;

      // Keterangan di belakang nickname: "(Zone: 2024)" atau "(Asia)"
      let suffix = '';
      if (zoneValue !== '') {
        if (gameForm.zone) {
          suffix = ' (Zone: ' + escapeHtml(zoneValue) + ')';
        } else {
          suffix = ' (' + escapeHtml(zoneValue) + ')';
        }
      }
      showVerifyMessage('ok', '✔ Akun terverifikasi: <b class="text-kanca-teal">' + escapeHtml(topupState.nickname) + '</b>' + suffix);
      renderAll();
    }, 600);
  }

  renderAll();
}


// ---------- Tahap 2: nominal ----------

// Warna label kecil di kartu nominal, tergantung isi tag-nya
function getTagClass(tag) {
  if (tag.startsWith('-')) {
    return 'bg-kanca-coral text-navy';
  }
  if (tag === 'TOP SELLER') {
    return 'bg-kanca-teal/10 text-kanca-teal';
  }
  return 'bg-sub text-muted';
}

function renderTabs() {
  let html = '';
  tabNames.forEach(function (tabName) {
    let stateClass = 'bg-sub text-muted hover:text-ink';
    if (tabName === topupState.tab) {
      stateClass = 'chip-on';
    }
    html += '<button type="button" data-tab="' + tabName + '" class="' + stateClass + ' shrink-0 rounded-md border border-transparent px-3 py-1.5 font-pixel text-[10px] uppercase">' + tabName + '</button>';
  });
  select('#tabs').innerHTML = html;

  selectAll('[data-tab]').forEach(function (button) {
    button.addEventListener('click', function () {
      topupState.tab = button.dataset.tab;
      topupState.item = null;
      renderAll();
    });
  });
}

function renderItems() {
  const items = products[topupState.tab];
  let html = '';

  items.forEach(function (item, index) {
    const isSelected = topupState.item === item;

    let boxClass = ITEM_BASE_CLASS + ' ' + ITEM_IDLE_CLASS;
    let checkClass = 'border-line text-transparent';
    let priceRowClass = 'bg-surface/60';
    if (isSelected) {
      boxClass = ITEM_BASE_CLASS + ' ' + ITEM_SELECTED_CLASS;
      checkClass = 'border-royal-deep bg-royal-deep text-white';
      priceRowClass = 'bg-kanca-coral/30';
    }

    let tagHtml = '<span></span>';
    if (item.tag) {
      tagHtml = '<span class="rounded px-1.5 py-0.5 font-pixel text-[10px] ' + getTagClass(item.tag) + '">' + item.tag + '</span>';
    }

    let oldPrice = '';
    if (item.was) {
      oldPrice = rupiah(item.was); // harga coret
    }

    html += `
      <button type="button" data-i="${index}" class="${boxClass}">
        <span class="flex items-start justify-between">
          ${tagHtml}
          <span class="grid h-5 w-5 place-items-center rounded-full border-2 text-[11px] ${checkClass}">✓</span>
        </span>
        <span class="mt-2 block break-words text-sm font-bold sm:text-[15px]">${item.name}</span>
        <span class="block h-4 text-[11px] text-muted line-through">${oldPrice}</span>
        <span class="-mx-1 mt-2 flex items-end justify-between rounded px-1 py-1.5 ${priceRowClass}">
          <span class="font-pixel text-[10px] text-muted">HARGA</span>
          <span class="font-mono text-sm font-extrabold sm:text-lg">${rupiah(item.price)}</span>
        </span>
      </button>`;
  });
  select('#items').innerHTML = html;

  selectAll('[data-i]').forEach(function (button) {
    button.addEventListener('click', function () {
      topupState.item = items[Number(button.dataset.i)];
      renderAll();
    });
  });
}


// ---------- Tahap 3: metode pembayaran ----------
function renderPayments() {
  // Harga setelah potongan (null kalau belum memilih nominal)
  let priceAfterDiscount = null;
  if (topupState.item !== null) {
    priceAfterDiscount = topupState.item.price - getTotalDiscount();
  }

  let html = '';
  PAYMENTS.forEach(function (payment) {
    const isSelected = topupState.payId === payment.id;

    let boxClass = PAY_BASE_CLASS + ' ' + PAY_IDLE_CLASS;
    let totalClass = '';
    if (isSelected) {
      boxClass = PAY_BASE_CLASS + ' ' + PAY_SELECTED_CLASS;
      totalClass = 'text-kanca-teal';
    }

    let badgeHtml = '';
    if (payment.badge) {
      badgeHtml = '<span class="rounded bg-kanca-teal px-1.5 py-0.5 font-pixel text-[10px] text-white">' + payment.badge + '</span>';
    }

    let feeLabel = 'FREE ADMIN';
    let feeClass = 'text-kanca-teal';
    if (payment.fee) {
      feeLabel = 'BIAYA: ' + rupiah(payment.fee).toUpperCase();
      feeClass = 'text-muted';
    }

    let totalText = '-';
    if (priceAfterDiscount !== null) {
      totalText = rupiah(priceAfterDiscount + payment.fee);
    }

    html += `
      <button type="button" data-pay="${payment.id}" class="${boxClass}">
        <span class="grid h-10 w-11 shrink-0 place-items-center rounded-md bg-surface font-pixel text-[10px] sm:h-11 sm:w-12">${payment.short}</span>
        <span class="min-w-0 flex-1">
          <span class="flex flex-wrap items-center gap-2"><b class="text-sm sm:text-[15px]">${payment.name}</b>${badgeHtml}</span>
          <span class="block truncate text-xs text-muted">${payment.desc}</span>
        </span>
        <span class="shrink-0 text-right">
          <span class="block font-pixel text-[10px] ${feeClass}">${feeLabel}</span>
          <span class="font-mono text-lg font-extrabold ${totalClass}">${totalText}</span>
        </span>
      </button>`;
  });
  select('#pay-list').innerHTML = html;

  selectAll('[data-pay]').forEach(function (button) {
    button.addEventListener('click', function () {
      topupState.payId = button.dataset.pay;
      renderAll();
    });
  });
}


// ---------- Tahap 4: ringkasan pesanan ----------

// Mengisi kotak "bonus promo" di bawah kolom kode promo
function renderPromoMessage() {
  const box = select('#promo-msg');
  const result = getPromoResult();

  if (result === null || !result.ok) {
    return; // pesan kesalahan ditampilkan oleh tombol PAKAI, bukan di sini
  }

  let label = '✓ Kode ' + result.promo.code;
  if (result.promo.percent) {
    label += ' (-' + result.promo.percent + '%)';
  }

  let value = '+' + result.bonusCoin + ' KOIN';
  if (result.discount) {
    value = formatSignedRupiah(-result.discount);
  }

  box.className = PROMO_OK_CLASS;
  box.innerHTML = '<span>' + label + '</span><span>' + value + '</span>';
}

// Mengisi pilihan voucher milik pengguna
function renderVoucherSelect() {
  const vouchers = getVouchers();
  const wrapper = select('#voucher-wrap');
  const dropdown = select('#voucher-select');

  wrapper.classList.toggle('hidden', vouchers.length === 0);

  let html = '<option value="">Tanpa voucher</option>';
  vouchers.forEach(function (voucher) {
    // Voucher tidak bisa dipilih kalau harga belum mencapai minimal transaksi
    let disabled = '';
    if (topupState.item !== null && topupState.item.price < voucher.min) {
      disabled = 'disabled';
    }
    let expiry = '';
    if (voucher.expiresAt) {
      expiry = ' · s/d ' + formatDate(voucher.expiresAt, 'short');
    }
    html += '<option value="' + voucher.id + '" ' + disabled + '>Diskon ' + rupiah(voucher.amount)
      + ' (min ' + rupiah(voucher.min) + expiry + ')</option>';
  });
  dropdown.innerHTML = html;

  // Pertahankan pilihan lama kalau masih sah
  let stillValid = false;
  vouchers.forEach(function (voucher) {
    if (voucher.id === topupState.voucherId && topupState.item !== null && topupState.item.price >= voucher.min) {
      stillValid = true;
    }
  });
  if (stillValid) {
    dropdown.value = topupState.voucherId;
  } else {
    dropdown.value = '';
  }
  topupState.voucherId = dropdown.value;
}

// Pesan di bawah tombol bayar: apa yang masih kurang
function getMissingStepMessage(isWalletMissing) {
  // if (!topupState.verified) {
  //   return 'Isi ID akun dulu (bebas).';
  // }
  if (topupState.item === null) {
    return 'Pilih nominal top up dulu.';
  }
  if (isWalletMissing) {
    return 'Isi nomor e-wallet dulu.';
  }
  return '';
}

function renderSummary() {
  const payment = findPayment(topupState.payId);
  const item = topupState.item;
  const price = item ? item.price : 0;
  const discount = getTotalDiscount();
  let total = 0;
  if (item !== null) {
    total = price - discount + payment.fee;
  }

  // Ringkasan data
  let userIdText = '-';
  if (uidInput.value) {
    userIdText = uidInput.value;
    if (zoneInput !== null && zoneInput.value) {
      userIdText += ' (' + zoneInput.value + ')';
    }
  }
  select('#s-uid').textContent = userIdText;
  select('#s-item').textContent = item ? item.name : '-';
  if (payment.short === 'QRIS') {
    select('#s-pay').textContent = 'QRIS (Instan)';
  } else {
    select('#s-pay').textContent = payment.name;
  }

  // Rincian harga
  select('#s-price').textContent = item ? rupiah(price) : '-';
  select('#s-disc').textContent = formatSignedRupiah(-discount);
  select('#s-fee').textContent = payment.fee ? rupiah(payment.fee) : 'GRATIS';
  select('#s-total').textContent = rupiah(total);
  select('#m-total').textContent = rupiah(total);
  select('#m-item').textContent = item ? item.name.toUpperCase() : 'PILIH NOMINAL';

  // Perkiraan KancaKoin
  const estimate = estimateCoins(total, getPromoBonusCoin());
  select('#s-coin').textContent = estimate.total;
  select('#s-balance').textContent = getCoins();

  const noteParts = [];
  if (estimate.levelBonus) {
    noteParts.push('bonus Level ' + estimate.level.lv + ' +' + estimate.levelBonus);
  }
  if (estimate.promoBonus) {
    noteParts.push('bonus promo +' + estimate.promoBonus);
  }
  let coinNote = '';
  if (noteParts.length > 0) {
    coinNote = 'Sudah termasuk ' + noteParts.join(' dan ') + '. ';
  }
  select('#s-coin-note').textContent = coinNote + 'Tukar jadi voucher diskon di halaman Promo.';

  renderPromoMessage();
  renderVoucherSelect();
  select('#promo-btn').textContent = topupState.promoCode ? 'LEPAS' : 'PAKAI';

  // Kolom nomor e-wallet hanya muncul untuk metode e-wallet
  const needsWallet = !!payment.wallet;
  select('#wallet-wrap').classList.toggle('hidden', !needsWallet);
  select('#wallet-label').textContent = 'NOMOR ' + payment.short.replace('SPAY', 'SHOPEEPAY');
  const walletMissing = needsWallet && topupState.phone.length < 1;

  // Tombol bayar aktif kalau semua syarat terpenuhi
  const isReady = topupState.verified && item !== null && !walletMissing;
  select('#pay-btn').disabled = !isReady;
  if (isReady) {
    select('#pay-hint').textContent = '';
  } else {
    select('#pay-hint').textContent = getMissingStepMessage(walletMissing);
  }
}

// Menggambar ulang seluruh halaman sesuai topupState
function renderAll() {
  renderTabs();
  renderItems();
  renderPayments();
  renderSummary();
}


// ---------- Kode promo, voucher, nomor e-wallet ----------
function setupPromoControls() {
  select('#promo-btn').addEventListener('click', function () {
    const messageBox = select('#promo-msg');

    // Tombol berfungsi sebagai "LEPAS" kalau promo sedang dipakai
    if (topupState.promoCode !== '') {
      topupState.promoCode = '';
      select('#promo-input').value = '';
      messageBox.classList.add('hidden');
      renderAll();
      return;
    }

    function showError(text) {
      messageBox.className = PROMO_ERROR_CLASS;
      messageBox.textContent = text;
    }

    const code = select('#promo-input').value.trim().toUpperCase();
    if (code === '') {
      showError('Masukkan kode promo dulu.');
      return;
    }
    if (topupState.item === null) {
      showError('Pilih nominal dulu sebelum pakai kode.');
      return;
    }
    const result = calcPromo(code, game.slug, topupState.item.price);
    if (!result.ok) {
      showError(result.reason);
      return;
    }

    topupState.promoCode = code;
    select('#promo-input').value = code;
    renderAll();
  });

  select('#voucher-select').addEventListener('change', function (event) {
    topupState.voucherId = event.target.value;
    renderAll();
  });

  // Nomor e-wallet hanya boleh angka
  select('#wallet-no').addEventListener('input', function (event) {
    event.target.value = event.target.value.replace(/\D/g, '');
    topupState.phone = event.target.value;
    renderSummary();
  });
}


// ---------- Bayar ----------

// Membuat kode pesanan acak, contoh: KG-7XK2M9PA
function makeOrderId() {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // tanpa huruf yang mirip (O/0, I/1)
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += letters[Math.floor(Math.random() * letters.length)];
  }
  return 'KG-' + code;
}

function placeOrder() {
  if (!topupState.verified || topupState.item === null) {
    return;
  }

  const payment = findPayment(topupState.payId);
  const discount = getTotalDiscount();
  const total = topupState.item.price - discount + payment.fee;
  const now = Date.now();

  // Voucher dipakai sekali. Kalau pesanan kedaluwarsa, voucher dikembalikan otomatis.
  let voucher = null;
  if (getVoucherDiscount() > 0) {
    voucher = takeVoucher(topupState.voucherId);
  }

  // Daftar promo yang dipakai, contoh: "KANCABONUS + VOUCHER KOIN"
  const promoLabels = [];
  const promoResult = getPromoResult();
  if (promoResult !== null && promoResult.ok) {
    promoLabels.push(topupState.promoCode);
  }
  if (voucher !== null) {
    promoLabels.push('VOUCHER KOIN');
  }

  // E-wallet: pembayaran langsung dianggap diterima (demo) -> invoice langsung "memproses".
  // QRIS: tampil kode QR dulu, lalu pengguna menekan CEK STATUS PEMBAYARAN.
  let status = 'pending';
  let processingAt = 0;
  if (payment.wallet) {
    status = 'processing';
    processingAt = now;
  }

  let zoneValue = '';
  if (zoneInput !== null) {
    zoneValue = zoneInput.value.trim();
  }
  let phone = '';
  if (payment.wallet) {
    phone = topupState.phone;
  }

  const order = {
    id: makeOrderId(),
    game: game.name,
    slug: game.slug,
    userId: uidInput.value.trim(),
    zone: zoneValue,
    nickname: topupState.nickname,
    item: topupState.item.name,
    price: topupState.item.price,
    discount: discount,
    fee: payment.fee,
    total: total,
    method: payment.name,
    promo: promoLabels.join(' + '),
    coin: estimateCoins(total, getPromoBonusCoin()).total,
    bonusCoin: getPromoBonusCoin(),
    voucher: voucher,
    phone: phone,
    status: status,
    processingAt: processingAt,
    paidAt: processingAt,
    createdAt: now,
    expiresAt: now + 15 * 60 * 1000, // batas bayar 15 menit
  };

  const orders = readStorage('kg-orders', {});
  orders[order.id] = order;
  writeStorage('kg-orders', orders);

  select('#pay-btn').disabled = true;
  location.href = 'invoice.html?id=' + order.id;
}


// ---------- Mulai ----------
function startTopupPage() {
  const slug = new URLSearchParams(location.search).get('game') || 'mobile-legends';
  game = findGame(slug);

  // Game tidak ditemukan: tampilkan pesan, hentikan
  if (game === undefined) {
    select('#topup-grid').classList.add('hidden');
    select('#game-head').classList.add('hidden');
    select('#not-found').classList.remove('hidden');
    return;
  }

  gameForm = GAME_FORMS[slug] || {};
  gameTitle = gameForm.full || game.name;
  products = productsFor(game);
  tabNames = Object.keys(products);
  topupState.tab = tabNames[0];
  topupState.item = products[topupState.tab][0]; // nominal pertama terpilih sejak awal

  renderGameHeader();
  setupAccountFields();
  setupPromoControls();
  select('#pay-btn').addEventListener('click', placeOrder);
  renderAll();

  // Tombol "Pakai Promo" dari halaman promo mengirim ?promo=KODE
  const presetCode = new URLSearchParams(location.search).get('promo');
  if (presetCode) {
    select('#promo-input').value = presetCode.toUpperCase();
    select('#promo-btn').click();
  }
}

startTopupPage();
