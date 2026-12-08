// --- Storage Keys ---
const KEY_COINS = 'kg-coins';
const KEY_LIFETIME = 'kg-lifetime';
const KEY_COIN_LOG = 'kg-coin-log';
const KEY_VOUCHERS = 'kg-vouchers';
const KEY_ORDERS = 'kg-orders';
const KEY_USED_REFERRALS = 'kg-ref-codes';

function notifyRewardChanged() {
  window.dispatchEvent(new Event('kg-reward'));
}

// --- Saldo & Riwayat Koin ---
function getCoins() {
  return Number(readStorage(KEY_COINS, 0)) || 0;
}

function getLifetimeCoins() {
  return Number(readStorage(KEY_LIFETIME, 0)) || 0;
}

function getCoinLog() {
  return readStorage(KEY_COIN_LOG, []);
}

function addCoins(amount, type, note, orderId) {
  const balance = getCoins();
  const newBalance = balance + amount;

  if (newBalance < 0) {
    return false;
  }
  writeStorage(KEY_COINS, newBalance);

  const log = getCoinLog();
  log.unshift({
    t: Date.now(),
    type: type,
    amount: amount,
    note: note || '',
    ref: orderId || '',
    balance: newBalance,
  });
  writeStorage(KEY_COIN_LOG, log.slice(0, 60));

  notifyRewardChanged();
  return true;
}

// --- Level Member ---
function getLevel(lifetime) {
  if (lifetime === undefined) {
    lifetime = getLifetimeCoins();
  }

  let current = LEVELS[0];
  LEVELS.forEach(function (level) {
    if (lifetime >= level.min) {
      current = level;
    }
  });

  let next = null;
  for (const level of LEVELS) {
    if (level.min > lifetime) {
      next = level;
      break;
    }
  }

  let progress = 1;
  let remaining = 0;
  if (next !== null) {
    progress = Math.min(1, (lifetime - current.min) / (next.min - current.min));
    remaining = next.min - lifetime;
  }

  return {
    lv: current.lv,
    name: current.name,
    min: current.min,
    bonus: current.bonus,
    next: next,
    life: lifetime,
    progress: progress,
    remaining: remaining,
  };
}

// --- Koin Transaksi ---
function estimateCoins(totalPaid, promoBonus) {
  if (promoBonus === undefined) {
    promoBonus = 0;
  }
  const level = getLevel();
  const base = Math.max(0, Math.floor(totalPaid / COIN_RATE));
  const levelBonus = Math.floor(base * level.bonus);

  return {
    base: base,
    levelBonus: levelBonus,
    promoBonus: promoBonus,
    total: base + levelBonus + promoBonus,
    level: level,
  };
}

function grantOrderCoins(orderId) {
  const orders = readStorage(KEY_ORDERS, {});
  const order = orders[orderId];

  if (!order) {
    return null;
  }
  if (order.reward) {
    return order.reward;
  }

  if (order.coinGranted) {
    const currentLevel = getLevel().lv;
    order.reward = {
      base: order.coin || 0,
      levelBonus: 0,
      promoBonus: 0,
      total: order.coin || 0,
      balance: getCoins(),
      levelBefore: currentLevel,
      levelAfter: currentLevel,
      levelUp: false,
    };
    orders[orderId] = order;
    writeStorage(KEY_ORDERS, orders);
    return order.reward;
  }

  const base = Math.floor((order.total || 0) / COIN_RATE);
  let promoBonus = 0;
  if (order.bonusCoin !== undefined) {
    promoBonus = order.bonusCoin;
  } else {
    promoBonus = Math.max(0, (order.coin || 0) - base);
  }
  const levelBefore = getLevel();
  const levelBonus = Math.floor(base * levelBefore.bonus);
  const total = base + levelBonus + promoBonus;

  if (total > 0) {
    addCoins(total, 'purchase', 'Top up ' + order.item, order.id);
    writeStorage(KEY_LIFETIME, getLifetimeCoins() + total);
  }
  const levelAfter = getLevel();

  order.coinGranted = true;
  order.reward = {
    base: base,
    levelBonus: levelBonus,
    promoBonus: promoBonus,
    total: total,
    balance: getCoins(),
    levelBefore: levelBefore.lv,
    levelAfter: levelAfter.lv,
    levelUp: levelAfter.lv > levelBefore.lv,
  };
  orders[orderId] = order;
  writeStorage(KEY_ORDERS, orders);

  notifyRewardChanged();
  return order.reward;
}

// --- Voucher ---
function isVoucherActive(voucher) {
  return !voucher.expiresAt || voucher.expiresAt > Date.now();
}

function getVouchers() {
  return readStorage(KEY_VOUCHERS, []).filter(isVoucherActive);
}

function saveVouchers(list) {
  writeStorage(KEY_VOUCHERS, list);
  notifyRewardChanged();
}

function redeemVoucher(tierIndex) {
  const tier = VOUCHER_TIERS[tierIndex];

  if (!tier) {
    return { ok: false, reason: 'Pilihan voucher tidak ada.' };
  }
  if (getCoins() < tier.cost) {
    return { ok: false, reason: 'Saldo KancaKoin belum cukup.' };
  }
  const paid = addCoins(-tier.cost, 'redeem', 'Tukar voucher ' + rupiah(tier.amount));
  if (!paid) {
    return { ok: false, reason: 'Saldo KancaKoin belum cukup.' };
  }

  const now = Date.now();
  const randomPart = Math.random().toString(36).slice(2, 5).toUpperCase();
  const voucher = {
    id: 'V' + now.toString(36) + randomPart,
    amount: tier.amount,
    min: tier.min,
    cost: tier.cost,
    createdAt: now,
    expiresAt: now + VOUCHER_DAYS * 24 * 60 * 60 * 1000,
  };

  const allVouchers = readStorage(KEY_VOUCHERS, []);
  allVouchers.push(voucher);
  saveVouchers(allVouchers);

  return { ok: true, voucher: voucher };
}

function takeVoucher(voucherId) {
  const list = readStorage(KEY_VOUCHERS, []);
  const voucher = list.find(function (item) {
    return item.id === voucherId && isVoucherActive(item);
  });

  if (voucher === undefined) {
    return null;
  }
  saveVouchers(list.filter(function (item) {
    return item.id !== voucherId;
  }));
  return voucher;
}

function restoreVoucher(voucher) {
  if (!voucher || !isVoucherActive(voucher)) {
    return false;
  }
  const list = readStorage(KEY_VOUCHERS, []);
  const alreadyThere = list.some(function (item) {
    return item.id === voucher.id;
  });
  if (alreadyThere) {
    return false;
  }
  list.push(voucher);
  saveVouchers(list);
  return true;
}

function refundExpiredVouchers() {
  const orders = readStorage(KEY_ORDERS, {});
  let changed = false;

  Object.keys(orders).forEach(function (orderId) {
    const order = orders[orderId];
    const expired = order.status === 'pending' && Date.now() > order.expiresAt;

    if (expired && order.voucher && !order.voucherRefunded) {
      restoreVoucher(order.voucher);
      order.voucherRefunded = true;
      changed = true;
    }
  });

  if (changed) {
    writeStorage(KEY_ORDERS, orders);
  }
}

function getNextGoal() {
  const coins = getCoins();

  const affordable = VOUCHER_TIERS.filter(function (tier) {
    return coins >= tier.cost;
  });
  let best = null;
  if (affordable.length > 0) {
    best = affordable[affordable.length - 1];
  }

  let upcoming = null;
  for (const tier of VOUCHER_TIERS) {
    if (coins < tier.cost) {
      upcoming = tier;
      break;
    }
  }

  let missing = 0;
  if (upcoming !== null) {
    missing = upcoming.cost - coins;
  }

  return { best: best, upcoming: upcoming, missing: missing };
}

// --- Referral ---
function makeReferralCode(email) {
  const hash = hashText(email).toString(36).toUpperCase();
  return 'KG' + hash.slice(0, 5).padStart(5, 'X');
}

function claimReferralCode(code, email) {
  code = String(code || '').trim().toUpperCase();

  if (code === '') {
    return { ok: false, reason: 'Masukkan kode teman dulu.' };
  }
  if (email && code === makeReferralCode(email)) {
    return { ok: false, reason: 'Tidak bisa memakai kodemu sendiri.' };
  }
  if (!/^[A-Z0-9]{4,12}$/.test(code)) {
    return { ok: false, reason: 'Kode hanya boleh huruf/angka, 4-12 karakter.' };
  }

  const usedCodes = readStorage(KEY_USED_REFERRALS, []);
  if (usedCodes.includes(code)) {
    return { ok: false, reason: 'Kode ini sudah pernah kamu klaim. Coba kode lain.' };
  }
  usedCodes.push(code);
  writeStorage(KEY_USED_REFERRALS, usedCodes.slice(-50));

  addCoins(REFERRAL_COINS, 'referral', 'Klaim kode teman ' + code);
  return { ok: true, coins: REFERRAL_COINS };
}

// --- Init ---
function giveWelcomeCoins() {
  let isNewVisitor = false;
  try {
    isNewVisitor = localStorage.getItem(KEY_COINS) === null;
  } catch (error) {
    isNewVisitor = false;
  }
  if (!isNewVisitor) {
    return;
  }

  writeStorage(KEY_COINS, WELCOME_COINS);
  writeStorage(KEY_COIN_LOG, [{
    t: Date.now(),
    type: 'welcome',
    amount: WELCOME_COINS,
    note: 'Bonus pengunjung baru',
    ref: '',
    balance: WELCOME_COINS,
  }]);
}

giveWelcomeCoins();
refundExpiredVouchers();
window.addEventListener('storage', notifyRewardChanged);
