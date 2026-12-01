// ============================================================
// promo.js - halaman Promo & KancaKoin (promo.html)
//
// Isi halaman: dompet koin, daftar promo (bisa disaring), tukar koin jadi voucher,
// voucher milik kamu, riwayat koin, dan daftar level.
// ============================================================

// Pilihan penyaring daftar promo
const promoFilter = {
  game: 'all',   // 'all' atau slug game
  kind: 'all',   // 'all' | 'diskon' | 'cashback' | 'event'
};

// Nama tab yang lebih rapi untuk beberapa game
const PROMO_TAB_NAMES = {
  'wuthering-waves': 'Wuthering Waves',
  'honkai-star-rail': 'Honkai: Star Rail',
  'free-fire': 'Free Fire',
};

function getPromoTabName(slug) {
  if (PROMO_TAB_NAMES[slug]) {
    return PROMO_TAB_NAMES[slug];
  }
  const game = findGame(slug);
  if (game) {
    return game.name;
  }
  return slug;
}

// Teks kecil yang muncul sebentar di bawah layar
let toastTimer = null;
function showToast(message) {
  const toast = select('#toast');
  toast.textContent = message;
  toast.classList.remove('hidden');

  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () {
    toast.classList.add('hidden');
  }, 2600);
}


// ---------- Dompet KancaKoin ----------
function renderWallet() {
  const coins = getCoins();
  const level = getLevel();
  const goal = getNextGoal();

  select('#w-coins').textContent = formatNumber(coins);
  select('#w-level').textContent = '[MEMBER LEVEL ' + level.lv + ' · ' + level.name + ']';

  // Kalimat target tukar koin berikutnya
  let goalHtml = '';
  if (goal.best) {
    goalHtml = 'Cukup untuk voucher <b class="text-ink">' + rupiah(goal.best.amount) + '</b>';
    if (goal.upcoming) {
      goalHtml += ' · ' + formatNumber(goal.missing) + ' koin lagi untuk ' + rupiah(goal.upcoming.amount);
    }
  } else {
    goalHtml = 'Butuh <b class="text-ink">' + formatNumber(goal.missing) + '</b> koin lagi untuk voucher pertama (' + rupiah(goal.upcoming.amount) + ')';
  }
  select('#w-next').innerHTML = goalHtml;

  // Bar kemajuan menuju level berikutnya
  if (level.next) {
    select('#w-prog-label').innerHTML = 'Progress ke <b class="text-ink">Level ' + level.next.lv + '</b> (+' + Math.round(level.next.bonus * 100) + '% bonus koin)';
    select('#w-prog-num').textContent = formatNumber(level.life) + ' / ' + formatNumber(level.next.min);
  } else {
    select('#w-prog-label').innerHTML = '<b class="text-ink">Level maksimal</b> (+' + Math.round(level.bonus * 100) + '% bonus koin)';
    select('#w-prog-num').textContent = 'MAX';
  }
  select('#w-bar').style.width = Math.round(level.progress * 100) + '%';
  select('#t-balance').textContent = formatNumber(coins);
}


// ---------- Daftar promo ----------
function renderPromoTabs() {
  // Satu tab per game yang punya promo, ditambah tab "Semua Game"
  const slugs = [];
  PROMOS.forEach(function (promo) {
    if (!slugs.includes(promo.game)) {
      slugs.push(promo.game);
    }
  });
  const tabs = [{ key: 'all', label: 'Semua Game' }];
  slugs.forEach(function (slug) {
    tabs.push({ key: slug, label: getPromoTabName(slug) });
  });

  let html = '';
  tabs.forEach(function (tab) {
    let stateClass = 'text-ink hover:bg-sub';
    if (promoFilter.game === tab.key) {
      stateClass = 'chip-on';
    }
    html += '<button type="button" data-tab="' + tab.key + '" class="' + stateClass + ' shrink-0 rounded-lg border border-transparent px-3 py-1.5 text-[13px] font-semibold">' + tab.label + '</button>';
  });
  select('#promo-tabs').innerHTML = html;

  selectAll('[data-tab]').forEach(function (button) {
    button.addEventListener('click', function () {
      promoFilter.game = button.dataset.tab;
      renderPromoTabs();
      renderPromos();
    });
  });
}

function buildPromoCard(promo) {
  let tagBadge = '';
  if (promo.tag) {
    tagBadge = '<span class="absolute right-2 top-2 rounded bg-kanca-coral px-2 py-0.5 font-pixel text-[10px] text-navy">' + promo.tag + '</span>';
  }
  const bannerName = promo.game.toUpperCase().replace(/-/g, '_');

  return `
    <article class="pxl-card overflow-hidden">
      <div class="ph relative h-[120px] overflow-hidden rounded-none border-0 border-b border-dashed">
        ${coverImg({ slug: promo.game, name: promo.title })}
        ${tagBadge}
        <span class="ph-label rounded border border-line bg-surface px-2 py-1">[PROMO_BANNER: ${bannerName}]</span>
      </div>
      <div class="p-5">
        <h3 class="text-[15px] font-bold">${promo.title}</h3>
        <p class="mt-2 min-h-[42px] text-[13px] leading-relaxed text-muted">${promo.desc}</p>
        <p class="mt-2 font-pixel text-[10px] text-muted">📅 Berlaku s/d ${formatDate(promo.until)}</p>
      </div>
      <div class="flex items-center justify-between border-t border-line px-5 py-3.5">
        <button type="button" data-copy="${promo.code}" title="Salin kode" class="rounded-md border border-line bg-sub px-2.5 py-1.5 font-pixel text-[11px] hover:bg-line/40">${promo.code} ⧉</button>
        <a href="topup.html?game=${promo.game}&promo=${promo.code}" class="btn-pixel rounded-md bg-kanca-coral px-3.5 py-2 font-pixel text-[11px] font-bold text-navy">Pakai Promo ▸</a>
      </div>
    </article>`;
}

function renderPromos() {
  // Hanya promo yang belum berakhir dan cocok dengan penyaring
  const visiblePromos = PROMOS.filter(function (promo) {
    const isActive = promo.until > Date.now();
    const matchesGame = promoFilter.game === 'all' || promo.game === promoFilter.game;
    const matchesKind = promoFilter.kind === 'all' || promo.kind === promoFilter.kind;
    return isActive && matchesGame && matchesKind;
  });

  select('#promo-count').textContent = 'Menampilkan ' + visiblePromos.length + ' Promo Aktif';

  if (visiblePromos.length === 0) {
    select('#promo-grid').innerHTML = '<div class="pxl-card col-span-full p-10 text-center text-sm text-muted">Belum ada promo untuk filter ini.</div>';
    return;
  }

  let html = '';
  visiblePromos.forEach(function (promo) {
    html += buildPromoCard(promo);
  });
  select('#promo-grid').innerHTML = html;

  // Tombol salin kode
  selectAll('[data-copy]').forEach(function (button) {
    button.addEventListener('click', async function () {
      const code = button.dataset.copy;
      const copied = await copyText(code);
      if (copied) {
        showToast('Kode ' + code + ' disalin');
      } else {
        showToast('Kode: ' + code);
      }
    });
  });
}


// ---------- Tukar koin jadi voucher ----------
function renderVoucherTiers() {
  const coins = getCoins();
  let html = '';

  VOUCHER_TIERS.forEach(function (tier, index) {
    const isPopular = tier.badge === 'POPULER';
    const canRedeem = coins >= tier.cost;

    let boxClass = 'border-line bg-surface';
    let badgeClass = 'bg-kanca-green text-white';
    let tierLabelClass = 'text-muted';
    let buttonClass = 'border border-line bg-surface hover:bg-sub';
    if (isPopular) {
      boxClass = 'border-kanca-coral bg-kanca-coral/10';
      badgeClass = 'bg-kanca-coral text-navy';
      tierLabelClass = 'text-kanca-ember';
      buttonClass = 'btn-pixel bg-kanca-coral text-navy';
    } else if (tier.badge) {
      tierLabelClass = 'text-kanca-green';
    }

    let badgeHtml = '';
    if (tier.badge) {
      badgeHtml = '<span class="absolute -top-3 right-4 rounded px-2 py-0.5 font-pixel text-[10px] ' + badgeClass + '">' + tier.badge + '</span>';
    }

    let title = 'Diskon';
    if (index === 2) {
      title = 'Potongan';
    }

    let disabledAttributes = 'disabled title="Saldo koin belum cukup"';
    let buttonText = 'Koin Belum Cukup';
    if (canRedeem) {
      disabledAttributes = '';
      buttonText = 'Tukar Koin';
    }

    html += `
      <div class="relative rounded-xl border-2 p-5 ${boxClass}">
        ${badgeHtml}
        <div class="flex items-center justify-between font-pixel text-[10px]">
          <span>● ${tier.cost} KancaKoin</span>
          <span class="${tierLabelClass}">${tier.tier}</span>
        </div>
        <p class="mt-4 font-pixel text-xl">${title} ${rupiah(tier.amount)}</p>
        <p class="mt-3 min-h-[40px] text-[13px] text-muted">${tier.note}</p>
        <div class="mt-4 border-t border-dashed border-line pt-4">
          <button type="button" data-redeem="${index}" ${disabledAttributes} class="${buttonClass} h-10 w-full rounded-lg font-pixel text-[11px] font-bold disabled:cursor-not-allowed disabled:opacity-50">${buttonText}</button>
        </div>
      </div>`;
  });
  select('#tiers').innerHTML = html;

  selectAll('[data-redeem]').forEach(function (button) {
    button.addEventListener('click', function () {
      redeemTier(Number(button.dataset.redeem));
    });
  });
}

function redeemTier(tierIndex) {
  const result = redeemVoucher(tierIndex);
  if (!result.ok) {
    showToast(result.reason);
    return;
  }
  showToast('Berhasil! Voucher ' + rupiah(result.voucher.amount) + ' tersimpan.');
  renderAll();
}


// ---------- Voucher milik pengguna ----------
function renderMyVouchers() {
  const vouchers = getVouchers();
  select('#v-count').textContent = vouchers.length + ' AKTIF';

  if (vouchers.length === 0) {
    select('#v-list').innerHTML = '<li class="rounded-lg border border-dashed border-line py-6 text-center text-sm text-muted">Belum ada voucher. Tukar koinmu di atas.</li>';
    select('#owned').textContent = '';
    return;
  }

  let html = '';
  vouchers.forEach(function (voucher) {
    let expiry = '';
    if (voucher.expiresAt) {
      expiry = ' · berlaku s/d ' + formatDate(voucher.expiresAt);
    }
    html += `
      <li class="flex items-center justify-between gap-3 rounded-lg border border-dashed border-kanca-coral/70 bg-kanca-coral/10 p-3">
        <span class="min-w-0">
          <b class="block font-pixel text-[13px]">Diskon ${rupiah(voucher.amount)}</b>
          <span class="block text-[11px] text-muted">Min. transaksi ${rupiah(voucher.min)}${expiry}</span>
        </span>
        <a href="katalog.html" class="btn-pixel shrink-0 rounded-md bg-kanca-coral px-3 py-1.5 font-pixel text-[10px] font-bold text-navy">PAKAI</a>
      </li>`;
  });
  select('#v-list').innerHTML = html;
  select('#owned').textContent = 'Voucher muncul otomatis di halaman top up saat checkout (satu voucher per transaksi).';
}


// ---------- Riwayat koin ----------
function renderCoinLog() {
  const typeLabels = {
    welcome: 'Bonus awal',
    purchase: 'Transaksi',
    referral: 'Referral',
    redeem: 'Tukar voucher',
    refund: 'Pengembalian',
  };
  const entries = getCoinLog().slice(0, 10);

  if (entries.length === 0) {
    select('#coin-log').innerHTML = '<li class="py-6 text-center text-sm text-muted">Belum ada aktivitas koin.</li>';
    return;
  }

  let html = '';
  entries.forEach(function (entry) {
    const typeLabel = typeLabels[entry.type] || 'Koin';
    const title = entry.note || typeLabel;

    let amountClass = 'text-kanca-red';
    let amountText = String(entry.amount);
    if (entry.amount > 0) {
      amountClass = 'text-kanca-green';
      amountText = '+' + entry.amount;
    }

    html += `
      <li class="flex items-center justify-between gap-3 py-2.5 text-[13px]">
        <span class="min-w-0">
          <b class="block truncate">${escapeHtml(title)}</b>
          <span class="block text-[11px] text-muted">${typeLabel} · ${formatDate(entry.t)}</span>
        </span>
        <b class="shrink-0 font-mono ${amountClass}">${amountText}</b>
      </li>`;
  });
  select('#coin-log').innerHTML = html;
}


// ---------- Daftar level ----------
function renderLevelCards() {
  const currentLevel = getLevel();
  let html = '';

  LEVELS.forEach(function (level) {
    const isCurrent = level.lv === currentLevel.lv;
    const isUnlocked = level.lv < currentLevel.lv;

    let boxClass = 'border-line bg-surface';
    if (isCurrent) {
      boxClass = 'border-kanca-coral bg-kanca-coral/10';
    }

    let statusHtml = '';
    if (isCurrent) {
      statusHtml = '<span class="text-kanca-ember">KAMU DI SINI</span>';
    } else if (isUnlocked) {
      statusHtml = '<span class="text-kanca-green">TERBUKA ✓</span>';
    }

    let requirement = 'Level awal untuk semua pemain';
    if (level.min) {
      requirement = 'Total ' + formatNumber(level.min) + ' koin didapat';
    }
    let bonusText = 'Koin standar dari pembelian';
    if (level.bonus) {
      bonusText = '<b>+' + Math.round(level.bonus * 100) + '%</b> bonus koin dari pembelian';
    }

    html += `
      <div class="rounded-xl border-2 p-4 ${boxClass}">
        <div class="flex justify-between font-pixel text-[10px]"><span>LEVEL ${level.lv}</span>${statusHtml}</div>
        <p class="mt-3 font-pixel text-lg">${level.name}</p>
        <p class="mt-1 text-[13px] text-muted">${requirement}</p>
        <p class="mt-3 text-[13px]">${bonusText}</p>
      </div>`;
  });
  select('#levels').innerHTML = html;
}


// ---------- Mulai ----------

// Menggambar ulang bagian yang bergantung pada saldo koin & voucher
function renderAll() {
  renderWallet();
  renderVoucherTiers();
  renderMyVouchers();
  renderCoinLog();
  renderLevelCards();
}

select('#promo-type').addEventListener('change', function (event) {
  promoFilter.kind = event.target.value;
  renderPromos();
});

// Saldo bisa berubah dari tab lain; ikut diperbarui
window.addEventListener('kg-reward', renderAll);

renderAll();
renderPromoTabs();
renderPromos();
