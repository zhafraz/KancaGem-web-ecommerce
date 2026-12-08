// --- State Halaman ---
let game = null;
let gameForm = {};
let products = {};
let tabNames = [];
let gameTitle = '';

let uidInput = null;
let zoneInput = null;

const topupState = {
  tab: '',
  item: null,
  payId: 'qris',
  promoCode: '',
  voucherId: '',
  verified: false,
  nickname: '',
  phone: '',
  checkCounter: 0,
};

// --- Kelas UI ---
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

// --- Perhitungan Harga & Diskon ---
function findPayment(paymentId) {
  return PAYMENTS.find(function (payment) {
    return payment.id === paymentId;
  });
}

function getPromoResult() {
  if (topupState.promoCode === '' || topupState.item === null) {
    return null;
  }
  return calcPromo(topupState.promoCode, game.slug, topupState.item.price);
}

function getPromoDiscount() {
  const result = getPromoResult();
  if (result !== null && result.ok) {
    return result.discount;
  }
  return 0;
}

function getPromoBonusCoin() {
  const result = getPromoResult();
  if (result !== null && result.ok) {
    return result.bonusCoin;
  }
  return 0;
}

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

function getTotalDiscount() {
  if (topupState.item === null) {
    return 0;
  }
  const discount = getPromoDiscount() + getVoucherDiscount();
  return Math.min(topupState.item.price, discount);
}

function formatSignedRupiah(number) {
  if (number < 0) {
    return '-' + rupiah(Math.abs(number));
  }
  return rupiah(Math.abs(number));
}

// --- Header Game ---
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


// --- Tahap 1: Data Akun ---
function setupAccountFields() {
  const wrapper = select('#zone-wrap');

  if (gameForm.zone) {
    wrapper.innerHTML = '<label for="zone" class="font-pixel text-[10px] text-muted">SERVER / ZONE ID</label>'
      + '<input id="zone" maxlength="10" autocomplete="off" placeholder="Bebas, contoh: ' + (gameForm.zoneHint || '2024') + '" class="' + ZONE_FIELD_CLASS + '" />';
  } else if (gameForm.server) {
    let options = '';
    gameForm.server.forEach(function (serverName) {
      options += '<option>' + serverName + '</option>';
    });
    wrapper.innerHTML = '<label for="zone" class="font-pixel text-[10px] text-muted">SERVER</label>'
      + '<select id="zone" class="' + ZONE_FIELD_CLASS + '">' + options + '</select>';
  } else {
    wrapper.remove();
    select('#account-fields').classList.remove('sm:grid-cols-[1.5fr_1fr]');
  }

  uidInput = select('#uid');
  zoneInput = select('#zone');

  if (gameForm.zone) {
    select('#hint').textContent = '';
    select('#help-1').textContent = 'Pastikan User ID dan Zone ID sudah tepat sesuai di aplikasi.';
  } else {
    select('#help-1').textContent = 'Pastikan User ID sudah tepat sesuai di aplikasi.';
  }

  uidInput.addEventListener('input', checkAccount);
  if (zoneInput !== null) {
    zoneInput.addEventListener('input', checkAccount);
  }
}

function showVerifyMessage(kind, html) {
  const box = select('#verify');
  box.className = VERIFY_BASE_CLASS + VERIFY_STATE_CLASS[kind];
  box.innerHTML = html;
}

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

    setTimeout(function () {
      if (thisCheck !== topupState.checkCounter) {
        return; // Abaikan hasil cek lama
      }

      let sum = 0;
      for (const character of userId) {
        sum = sum + character.charCodeAt(0);
      }
      topupState.nickname = NICKNAMES[sum % NICKNAMES.length];
      topupState.verified = true;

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

// --- Tahap 2: Nominal ---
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
      oldPrice = rupiah(item.was);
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


// --- Tahap 3: Pembayaran ---
function renderPayments() {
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
        <span class="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-lg border border-line bg-white font-pixel text-[10px] text-navy sm:h-14 sm:w-14">${paymentLogoHtml(payment)}</span>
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


// --- Tahap 4: Ringkasan ---
function renderPromoMessage() {
  const box = select('#promo-msg');
  const result = getPromoResult();

  if (result === null || !result.ok) {
    return;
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

function renderVoucherSelect() {
  const vouchers = getVouchers();
  const wrapper = select('#voucher-wrap');
  const dropdown = select('#voucher-select');

  wrapper.classList.toggle('hidden', vouchers.length === 0);

  let html = '<option value="">Tanpa voucher</option>';
  vouchers.forEach(function (voucher) {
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

function getMissingStepMessage(isWalletMissing) {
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

  select('#s-price').textContent = item ? rupiah(price) : '-';
  select('#s-disc').textContent = formatSignedRupiah(-discount);
  select('#s-fee').textContent = payment.fee ? rupiah(payment.fee) : 'GRATIS';
  select('#s-total').textContent = rupiah(total);
  select('#m-total').textContent = rupiah(total);
  select('#m-item').textContent = item ? item.name.toUpperCase() : 'PILIH NOMINAL';

  const coinEl = select('#s-coin');
  const balanceEl = select('#s-balance');
  const coinNoteEl = select('#s-coin-note');
  if (coinEl !== null || balanceEl !== null || coinNoteEl !== null) {
    const estimate = estimateCoins(total, getPromoBonusCoin());
    if (coinEl !== null) {
      coinEl.textContent = estimate.total;
    }
    if (balanceEl !== null) {
      balanceEl.textContent = getCoins();
    }

    if (coinNoteEl !== null) {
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
      coinNoteEl.textContent = coinNote + 'Tukar jadi voucher diskon di halaman Promo.';
    }
  }

  renderPromoMessage();
  renderVoucherSelect();
  select('#promo-btn').textContent = topupState.promoCode ? 'LEPAS' : 'PAKAI';

  const needsWallet = !!payment.wallet;
  select('#wallet-wrap').classList.toggle('hidden', !needsWallet);
  select('#wallet-label').textContent = 'NOMOR ' + payment.short.replace('SPAY', 'SHOPEEPAY');
  const walletMissing = needsWallet && topupState.phone.length < 1;

  const isReady = topupState.verified && item !== null && !walletMissing;
  select('#pay-btn').disabled = !isReady;
  if (isReady) {
    select('#pay-hint').textContent = '';
  } else {
    select('#pay-hint').textContent = getMissingStepMessage(walletMissing);
  }
}

function renderAll() {
  renderTabs();
  renderItems();
  renderPayments();
  renderSummary();
}

// --- Promo, Voucher & Wallet ---
function setupPromoControls() {
  select('#promo-btn').addEventListener('click', function () {
    const messageBox = select('#promo-msg');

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

  select('#wallet-no').addEventListener('input', function (event) {
    event.target.value = event.target.value.replace(/\D/g, '');
    topupState.phone = event.target.value;
    renderSummary();
  });
}

// --- Checkout ---
function makeOrderId() {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Hindari huruf mirip (O/0, I/1)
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

  let voucher = null;
  if (getVoucherDiscount() > 0) {
    voucher = takeVoucher(topupState.voucherId);
  }

  const promoLabels = [];
  const promoResult = getPromoResult();
  if (promoResult !== null && promoResult.ok) {
    promoLabels.push(topupState.promoCode);
  }
  if (voucher !== null) {
    promoLabels.push('VOUCHER KOIN');
  }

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
    expiresAt: now + 15 * 60 * 1000,
  };

  const orders = readStorage('kg-orders', {});
  orders[order.id] = order;
  if (!writeStorage('kg-orders', orders)) {
    if (voucher !== null) {
      restoreVoucher(voucher);
    }
    select('#pay-hint').textContent = 'Gagal menyimpan pesanan. Pastikan penyimpanan browser (localStorage) aktif dan tidak penuh.';
    return;
  }

  select('#pay-btn').disabled = true;
  location.href = 'invoice.html?id=' + order.id;
}

// --- Init ---
function startTopupPage() {
  const slug = new URLSearchParams(location.search).get('game') || 'mobile-legends';
  game = findGame(slug);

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
  topupState.item = products[topupState.tab][0];

  renderGameHeader();
  setupAccountFields();
  setupPromoControls();
  select('#pay-btn').addEventListener('click', placeOrder);
  renderAll();

  const presetCode = new URLSearchParams(location.search).get('promo');
  if (presetCode) {
    select('#promo-input').value = presetCode.toUpperCase();
    select('#promo-btn').click();
  }
}

startTopupPage();
