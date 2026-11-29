// KancaGem - halaman promo: dompet KancaKoin, daftar promo & tukar koin jadi voucher
(() => {
  const P = { tab: 'all', type: 'all' };
  const gameName = (slug) => (GAMES.find((g) => g.slug === slug) || {}).name || slug;
  const TAB_LABEL = { 'wuthering-waves': 'Wuthering Waves', 'honkai-star-rail': 'Honkai: Star Rail', 'free-fire': 'Free Fire' };
  const tabLabel = (s) => TAB_LABEL[s] || gameName(s);
  const fmtDate = (t) => new Date(t).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });

  let toastTimer;
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg; el.classList.remove('hidden');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.add('hidden'), 2600);
  }

  /* ---------- Dompet ---------- */
  function renderWallet() {
    const c = getCoins();
    const lv = c >= 1000 ? 2 : 1;
    $('#w-coins').textContent = c.toLocaleString('id-ID');
    $('#w-level').textContent = `[STATUS: MEMBER LEVEL ${lv}]`;
    $('#w-rp').textContent = rupiah(c * 10);
    $('#w-prog-label').innerHTML = lv === 1 ? 'Progress ke <b class="text-ink">Level 2</b> (+15% Bonus)' : '<b class="text-ink">Level 2</b> aktif (+15% Bonus)';
    $('#w-prog-num').textContent = `${Math.min(c, 1000).toLocaleString('id-ID')} / 1.000`;
    $('#w-bar').style.width = Math.min(100, c / 10) + '%';
    $('#t-balance').textContent = c.toLocaleString('id-ID');
  }

  /* ---------- Promo ---------- */
  function renderTabs() {
    const slugs = [...new Set(PROMOS.map((p) => p.game))];
    $('#promo-tabs').innerHTML = [['all', 'Semua Game'], ...slugs.map((s) => [s, tabLabel(s)])].map(([k, l]) =>
      `<button type="button" data-tab="${k}" class="${P.tab === k ? 'chip-on' : 'text-ink hover:bg-sub'} shrink-0 rounded-lg border border-transparent px-3 py-1.5 text-[13px] font-semibold">${l}</button>`).join('');
    $$('[data-tab]').forEach((b) => b.addEventListener('click', () => { P.tab = b.dataset.tab; renderTabs(); renderPromos(); }));
  }

  function renderPromos() {
    const list = PROMOS.filter((p) => p.until > Date.now() && (P.tab === 'all' || p.game === P.tab) && (P.type === 'all' || p.kind === P.type));
    $('#promo-count').textContent = `Menampilkan ${list.length} Promo Aktif`;
    $('#promo-grid').innerHTML = list.length ? list.map((p) => `
      <article class="pxl-card overflow-hidden">
        <div class="ph relative h-[120px] rounded-none border-0 border-b border-dashed">
          ${p.tag ? `<span class="absolute right-2 top-2 rounded bg-kanca-yellow px-2 py-0.5 font-pixel text-[9px] text-[#1E293B]">${p.tag}</span>` : ''}
          <span class="ph-label rounded border border-line bg-surface px-2 py-1">[PROMO_BANNER: ${p.game.toUpperCase().replace(/-/g, '_')}]</span>
        </div>
        <div class="p-5">
          <h3 class="text-[15px] font-bold">${p.title}</h3>
          <p class="mt-2 min-h-[42px] text-[13px] leading-relaxed text-muted">${p.desc}</p>
          <p class="mt-2 font-pixel text-[10px] text-muted">📅 Berlaku s/d ${fmtDate(p.until)}</p>
        </div>
        <div class="flex items-center justify-between border-t border-line px-5 py-3.5">
          <button type="button" data-copy="${p.code}" title="Salin kode" class="rounded-md border border-line bg-sub px-2.5 py-1.5 font-pixel text-[11px] hover:bg-line/40">${p.code} ⧉</button>
          <a href="topup.html?game=${p.game}&promo=${p.code}" class="btn-pixel rounded-md bg-kanca-yellow px-3.5 py-2 font-pixel text-[11px] font-bold text-[#1E293B]">Pakai Promo ▸</a>
        </div>
      </article>`).join('')
      : '<div class="pxl-card col-span-full p-10 text-center text-sm text-muted">Belum ada promo untuk filter ini.</div>';
    $$('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(b.dataset.copy); toast(`Kode ${b.dataset.copy} disalin`); } catch (e) { toast(`Kode: ${b.dataset.copy}`); }
    }));
  }
  $('#promo-type').addEventListener('change', (e) => { P.type = e.target.value; renderPromos(); });

  /* ---------- Tukar koin ---------- */
  function renderTiers() {
    const c = getCoins();
    $('#tiers').innerHTML = VOUCHER_TIERS.map((t, i) => {
      const hot = t.badge === 'POPULER';
      const can = c >= t.cost;
      return `<div class="relative rounded-xl border-2 p-5 ${hot ? 'border-kanca-yellow bg-kanca-yellow/10' : 'border-line bg-surface'}">
        ${t.badge ? `<span class="absolute -top-3 right-4 rounded px-2 py-0.5 font-pixel text-[9px] ${hot ? 'bg-kanca-yellow text-[#1E293B]' : 'bg-kanca-green text-white'}">${t.badge}</span>` : ''}
        <div class="flex items-center justify-between font-pixel text-[10px]"><span>● ${t.cost} KancaKoin</span><span class="${hot ? 'text-kanca-orange' : t.badge ? 'text-kanca-green' : 'text-muted'}">${t.tier}</span></div>
        <p class="mt-4 font-pixel text-xl">${i === 2 ? 'Potongan' : 'Diskon'} ${rupiah(t.amount)}</p>
        <p class="mt-3 min-h-[40px] text-[13px] text-muted">${t.note}</p>
        <div class="mt-4 border-t border-dashed border-line pt-4">
          <button type="button" data-redeem="${i}" ${can ? '' : 'disabled title="Saldo koin belum cukup"'} class="${hot ? 'btn-pixel bg-kanca-yellow text-[#1E293B]' : 'border border-line bg-surface hover:bg-sub'} h-10 w-full rounded-lg font-pixel text-[11px] font-bold disabled:cursor-not-allowed disabled:opacity-50">${can ? 'Tukar Koin' : 'Koin Belum Cukup'}</button>
        </div>
      </div>`;
    }).join('');
    $$('[data-redeem]').forEach((b) => b.addEventListener('click', () => redeem(VOUCHER_TIERS[b.dataset.redeem])));
    const n = getVouchers().length;
    $('#owned').innerHTML = n ? `Kamu punya <b class="text-ink">${n} voucher</b> tersimpan. <a href="index.html#katalog" class="font-semibold text-kanca-blue underline">Pakai di halaman top up</a> (satu voucher per transaksi).` : 'Voucher hasil tukar akan muncul di halaman top up saat checkout.';
  }

  function redeem(t) {
    const c = getCoins();
    if (c < t.cost) return toast('Saldo KancaKoin belum cukup.');
    setCoins(c - t.cost);
    saveVouchers([...getVouchers(), { id: 'V' + Date.now().toString(36), amount: t.amount, min: t.min, createdAt: Date.now() }]);
    toast(`Berhasil! Voucher ${rupiah(t.amount)} tersimpan.`);
    renderWallet(); renderTiers();
  }

  renderWallet(); renderTabs(); renderPromos(); renderTiers();
})();
