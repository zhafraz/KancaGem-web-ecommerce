// ============================================================
// reward.js - sistem hadiah: KancaKoin, level member, voucher, referral
//
// Angka aturannya (COIN_RATE, LEVELS, VOUCHER_TIERS, dst.) ada di data.js.
// DEMO: semua data disimpan di localStorage browser. Untuk toko sungguhan,
// fungsi-fungsi di file ini harus dipindahkan ke server.
// ============================================================

// Nama "laci" di localStorage tempat data disimpan
const KEY_COINS = 'kg-coins';          // saldo koin sekarang
const KEY_LIFETIME = 'kg-lifetime';    // total koin yang pernah didapat (untuk level)
const KEY_COIN_LOG = 'kg-coin-log';    // riwayat koin
const KEY_VOUCHERS = 'kg-vouchers';    // voucher yang dimiliki
const KEY_ORDERS = 'kg-orders';        // semua pesanan
const KEY_USED_REFERRALS = 'kg-ref-codes';

// Memberi tahu bagian lain halaman bahwa koin / voucher berubah
// (contoh: chip saldo di header ikut diperbarui).
function notifyRewardChanged() {
  window.dispatchEvent(new Event('kg-reward'));
}


// ---------- Saldo & riwayat koin ----------

function getCoins() {
  return Number(readStorage(KEY_COINS, 0)) || 0;
}

function getLifetimeCoins() {
  return Number(readStorage(KEY_LIFETIME, 0)) || 0;
}

function getCoinLog() {
  return readStorage(KEY_COIN_LOG, []);
}

// Tambah (atau kurangi, kalau angkanya negatif) saldo koin dan catat di riwayat.
//   type: 'welcome' | 'purchase' | 'referral' | 'redeem' | 'refund'
// Mengembalikan false kalau saldo tidak cukup.
function addCoins(amount, type, note, orderId) {
  const balance = getCoins();
  const newBalance = balance + amount;

  if (newBalance < 0) {
    return false;
  }
  writeStorage(KEY_COINS, newBalance);

  // Tambahkan catatan di urutan paling atas, simpan maksimal 60 catatan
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


// ---------- Level member ----------

// Mengembalikan info level untuk total koin "lifetime" tertentu:
//   lv, name, bonus      -> level sekarang
//   next                 -> level berikutnya (null kalau sudah maksimal)
//   progress             -> 0 sampai 1, menuju level berikutnya
//   remaining            -> sisa koin menuju level berikutnya
function getLevel(lifetime) {
  if (lifetime === undefined) {
    lifetime = getLifetimeCoins();
  }

  // Cari level tertinggi yang syarat minimalnya sudah tercapai
  let current = LEVELS[0];
  LEVELS.forEach(function (level) {
    if (lifetime >= level.min) {
      current = level;
    }
  });

  // Cari level berikutnya (syarat minimalnya masih di atas koin kita)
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


// ---------- Menghitung koin dari pembelian ----------

// Koin dasar = total bayar / COIN_RATE.
// Bonus level = koin dasar x persen bonus level. Bonus promo ditambahkan apa adanya.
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

// Beri koin untuk pesanan yang berhasil. Aman dipanggil berkali-kali:
// koin hanya diberikan SEKALI per pesanan, hasilnya disimpan di order.reward.
function grantOrderCoins(orderId) {
  const orders = readStorage(KEY_ORDERS, {});
  const order = orders[orderId];

  if (!order) {
    return null;
  }
  if (order.reward) {
    return order.reward; // sudah pernah diberikan
  }

  // Pesanan dari versi lama aplikasi: koinnya sudah diberikan dulu, jangan diberikan lagi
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

  // Hitung koin
  const base = Math.floor((order.total || 0) / COIN_RATE);
  let promoBonus = 0;
  if (order.bonusCoin !== undefined) {
    promoBonus = order.bonusCoin;
  } else {
    promoBonus = Math.max(0, (order.coin || 0) - base); // pesanan lama: bonus tersimpan di dalam "coin"
  }
  const levelBefore = getLevel();
  const levelBonus = Math.floor(base * levelBefore.bonus);
  const total = base + levelBonus + promoBonus;

  // Masukkan ke saldo, dan catat sebagai koin "lifetime" (untuk naik level)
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


// ---------- Voucher ----------

// Voucher masih berlaku kalau belum punya tanggal kedaluwarsa, atau tanggalnya belum lewat
function isVoucherActive(voucher) {
  return !voucher.expiresAt || voucher.expiresAt > Date.now();
}

// Voucher milik pengguna yang masih berlaku
function getVouchers() {
  return readStorage(KEY_VOUCHERS, []).filter(isVoucherActive);
}

function saveVouchers(list) {
  writeStorage(KEY_VOUCHERS, list);
  notifyRewardChanged();
}

// Tukar koin dengan voucher. tierIndex = nomor pilihan di VOUCHER_TIERS.
// Hasilnya { ok: true, voucher } atau { ok: false, reason }.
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

// Ambil voucher dari dompet saat checkout (voucher hanya bisa dipakai sekali).
// Mengembalikan voucher-nya, atau null kalau tidak ditemukan / sudah kedaluwarsa.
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

// Kembalikan voucher ke dompet (dipakai kalau pesanan kedaluwarsa sebelum dibayar)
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

// Pesanan yang kedaluwarsa tanpa dibayar: voucher yang dipakai dikembalikan (sekali saja).
// Fungsi ini dipanggil setiap halaman dibuka.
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

// Target tukar koin berikutnya:
//   best     = voucher terbaik yang SUDAH terjangkau saldo (atau null)
//   upcoming = voucher berikutnya yang BELUM terjangkau (atau null)
//   missing  = kekurangan koin untuk "upcoming"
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


// ---------- Referral (kode ajak teman) ----------

// Kode referral dibuat dari email: email yang sama selalu menghasilkan kode yang sama.
function makeReferralCode(email) {
  const hash = hashText(email).toString(36).toUpperCase();
  return 'KG' + hash.slice(0, 5).padStart(5, 'X');
}

// Klaim kode teman (DEMO: kode apa saja 4-12 huruf/angka diterima, tapi tiap kode hanya sekali).
// "email" boleh kosong; kalau diisi, kode milik sendiri ditolak.
// Hasilnya { ok: true, coins } atau { ok: false, reason }.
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


// ---------- Dijalankan sekali saat halaman dibuka ----------

// Pengunjung baru mendapat koin sambutan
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
window.addEventListener('storage', notifyRewardChanged); // perubahan dari tab lain
