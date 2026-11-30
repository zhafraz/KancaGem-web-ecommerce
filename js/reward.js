// KancaGem - mesin reward: KancaKoin, level member, voucher, riwayat koin.
// Semua angka aturan ada di data.js (COIN_RATE, LEVELS, VOUCHER_TIERS, dst).
// Demo: data disimpan di localStorage. Untuk produksi, pindahkan fungsi di sini ke server
const Reward = (() => {
  const K = { coins: 'kg-coins', life: 'kg-lifetime', log: 'kg-coin-log', vouchers: 'kg-vouchers', orders: 'kg-orders' };
  const read = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v === null || v === undefined ? d : v; } catch (e) { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const num = (k) => { try { return Number(localStorage.getItem(k)) || 0; } catch (e) { return 0; } };
  const notify = () => { try { window.dispatchEvent(new Event('kg-reward')); } catch (e) {} };

  /* ---------- Referral (kode dari email; klaim sekali per perangkat, tanpa perlu login) ---------- */
  const hash32 = (str) => { let h = 2166136261; for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36).toUpperCase(); };
  const refCode = (email) => 'KG' + hash32(email).slice(0, 5).padStart(5, 'X');

  /* ---------- Saldo & riwayat ---------- */
  const coins = () => num(K.coins);
  const lifetime = () => num(K.life);
  const log = () => read(K.log, []);

  // type: welcome | purchase | referral | redeem | refund. amount boleh negatif (tukar).
  function add(amount, type, note, ref) {
    const bal = coins();
    if (amount < 0 && bal + amount < 0) return false;
    write(K.coins, bal + amount);
    const entries = log();
    entries.unshift({ t: Date.now(), type, amount, note: note || '', ref: ref || '', balance: bal + amount });
    write(K.log, entries.slice(0, 60));
    notify();
    return true;
  }

  // Klaim kode teman (demo): kode apa saja (4-12 huruf/angka) boleh dicoba; tiap kode hanya bisa diklaim sekali.
  // email opsional: kalau sudah login, kode milik sendiri ditolak.
  function claimReferral(code, email) {
    code = String(code || '').trim().toUpperCase();
    if (!code) return { ok: false, reason: 'Masukkan kode teman dulu.' };
    if (email && code === refCode(email)) return { ok: false, reason: 'Tidak bisa memakai kodemu sendiri.' };
    if (!/^[A-Z0-9]{4,12}$/.test(code)) return { ok: false, reason: 'Kode hanya boleh huruf/angka, 4-12 karakter.' };
    const used = read('kg-ref-codes', []);
    if (used.includes(code)) return { ok: false, reason: 'Kode ini sudah pernah kamu klaim. Coba kode lain.' };
    write('kg-ref-codes', [...used, code].slice(-50));
    add(REFERRAL_COINS, 'referral', 'Klaim kode teman ' + code);
    return { ok: true, coins: REFERRAL_COINS };
  }

  /* ---------- Level ---------- */
  function level(life = lifetime()) {
    let cur = LEVELS[0];
    LEVELS.forEach((l) => { if (life >= l.min) cur = l; });
    const next = LEVELS.find((l) => l.min > life) || null;
    return {
      ...cur, next, life,
      // progres menuju level berikutnya (0..1); level maksimal = 1
      progress: next ? Math.min(1, (life - cur.min) / (next.min - cur.min)) : 1,
      remaining: next ? next.min - life : 0,
    };
  }

  /* ---------- Perhitungan koin ---------- */
  // Koin dasar dari total bayar, bonus level dari koin dasar, bonus promo ditambahkan apa adanya.
  function estimate(total, promoBonus = 0, life = lifetime()) {
    const lv = level(life);
    const base = Math.max(0, Math.floor(total / COIN_RATE));
    const levelBonus = Math.floor(base * lv.bonus);
    return { base, levelBonus, promoBonus, total: base + levelBonus + promoBonus, level: lv };
  }

  // Beri koin untuk pesanan yang sukses. Aman dipanggil berulang (idempoten per pesanan).
  function grant(orderId) {
    const all = read(K.orders, {});
    const o = all[orderId];
    if (!o) return null;
    if (o.reward) return o.reward;
    if (o.coinGranted) { // pesanan dari versi lama yang koinnya sudah diberikan
      o.reward = { base: o.coin || 0, levelBonus: 0, promoBonus: 0, total: o.coin || 0, balance: coins(), levelBefore: level().lv, levelAfter: level().lv, levelUp: false, legacy: true };
      all[orderId] = o; write(K.orders, all);
      return o.reward;
    }
    const base = Math.floor((o.total || 0) / COIN_RATE);
    const promoBonus = o.bonusCoin !== undefined ? o.bonusCoin : Math.max(0, (o.coin || 0) - base); // pesanan lama menyimpan bonus di dalam `coin`
    const before = level();
    const levelBonus = Math.floor(base * before.bonus);
    const total = base + levelBonus + promoBonus;
    if (total > 0) {
      add(total, 'purchase', `Top up ${o.item}`, o.id);
      write(K.life, lifetime() + total);
    }
    const after = level();
    o.coinGranted = true;
    o.reward = { base, levelBonus, promoBonus, total, balance: coins(), levelBefore: before.lv, levelAfter: after.lv, levelUp: after.lv > before.lv };
    all[orderId] = o; write(K.orders, all);
    notify();
    return o.reward;
  }

  /* ---------- Voucher ---------- */
  const isLive = (v) => !v.expiresAt || v.expiresAt > Date.now();
  const vouchers = () => read(K.vouchers, []).filter(isLive);
  const saveVouchers = (list) => { write(K.vouchers, list); notify(); };

  function redeem(tierIndex) {
    const t = VOUCHER_TIERS[tierIndex];
    if (!t) return { ok: false, reason: 'Pilihan voucher tidak ada.' };
    if (coins() < t.cost) return { ok: false, reason: 'Saldo KancaKoin belum cukup.' };
    if (!add(-t.cost, 'redeem', `Tukar voucher ${rupiah(t.amount)}`)) return { ok: false, reason: 'Saldo KancaKoin belum cukup.' };
    const now = Date.now();
    const v = { id: 'V' + now.toString(36) + Math.random().toString(36).slice(2, 5).toUpperCase(), amount: t.amount, min: t.min, cost: t.cost, createdAt: now, expiresAt: now + VOUCHER_DAYS * 864e5 };
    saveVouchers([...read(K.vouchers, []), v]);
    return { ok: true, voucher: v };
  }

  // Ambil voucher dari dompet saat checkout (sekali pakai). Mengembalikan voucher-nya.
  function takeVoucher(id) {
    const list = read(K.vouchers, []);
    const v = list.find((x) => x.id === id && isLive(x));
    if (!v) return null;
    saveVouchers(list.filter((x) => x.id !== id));
    return v;
  }
  // Kembalikan voucher bila pesanan kedaluwarsa sebelum dibayar.
  function restoreVoucher(v) {
    if (!v || !isLive(v)) return false;
    const list = read(K.vouchers, []);
    if (list.some((x) => x.id === v.id)) return false;
    saveVouchers([...list, v]);
    return true;
  }

  // Pesanan yang kedaluwarsa tanpa bayar: voucher dikembalikan (sekali). Dipanggil tiap halaman dibuka.
  function sweepExpired() {
    const all = read(K.orders, {});
    let dirty = false;
    Object.values(all).forEach((o) => {
      if (o.status === 'pending' && Date.now() > o.expiresAt && o.voucher && !o.voucherRefunded) {
        restoreVoucher(o.voucher);
        o.voucherRefunded = true; dirty = true;
      }
    });
    if (dirty) write(K.orders, all);
  }

  // Tiket tukar terdekat: voucher termurah yang belum terjangkau, atau yang terbaik yang sudah terjangkau
  function nextGoal() {
    const c = coins();
    const affordable = VOUCHER_TIERS.filter((t) => c >= t.cost);
    const upcoming = VOUCHER_TIERS.find((t) => c < t.cost) || null;
    return { affordable, best: affordable[affordable.length - 1] || null, upcoming, missing: upcoming ? upcoming.cost - c : 0 };
  }

  /* ---------- Inisialisasi ---------- */
  function init() {
    try {
      if (localStorage.getItem(K.coins) === null) {
        localStorage.setItem(K.coins, String(WELCOME_COINS));
        write(K.log, [{ t: Date.now(), type: 'welcome', amount: WELCOME_COINS, note: 'Bonus pengunjung baru', ref: '', balance: WELCOME_COINS }]);
      }
    } catch (e) {}
    sweepExpired();
  }
  init();
  window.addEventListener('storage', notify);

  return { coins, lifetime, log, add, refCode, claimReferral, level, estimate, grant, vouchers, redeem, takeVoucher, restoreVoucher, sweepExpired, nextGoal };
})();