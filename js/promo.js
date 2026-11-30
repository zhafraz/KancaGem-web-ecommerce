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

  const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const fmtShort = (t) => new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });

  /* ---------- Dompet ---------- */
  function renderWallet() {
    const c = Reward.coins(), lv = Reward.level(), g = Reward.nextGoal();
    $('#w-coins').textContent = c.toLocaleString('id-ID');
    $('#w-level').textContent = `[MEMBER LEVEL ${lv.lv} · ${lv.name}]`;
    $('#w-next').innerHTML = g.best
      ? `Cukup untuk voucher <b class="text-ink">${rupiah(g.best.amount)}</b>${g.upcoming ? ` · ${g.missing.toLocaleString('id-ID')} koin lagi untuk ${rupiah(g.upcoming.amount)}` : ''}`
      : `Butuh <b class="text-ink">${g.missing.toLocaleString('id-ID')}</b> koin lagi untuk voucher pertama (${rupiah(g.upcoming.amount)})`;
    $('#w-prog-label').innerHTML = lv.next ? `Progress ke <b class="text-ink">Level ${lv.next.lv}</b> (+${Math.round(lv.next.bonus * 100)}% bonus koin)` : `<b class="text-ink">Level maksimal</b> (+${Math.round(lv.bonus * 100)}% bonus koin)`;
    $('#w-prog-num').textContent = lv.next ? `${lv.life.toLocaleString('id-ID')} / ${lv.next.min.toLocaleString('id-ID')}` : 'MAX';
    $('#w-bar').style.width = Math.round(lv.progress * 100) + '%';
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
          ${p.tag ? `<span class="absolute right-2 top-2 rounded bg-kanca-coral px-2 py-0.5 font-pixel text-[10px] text-navy">${p.tag}</span>` : ''}
          <span class="ph-label rounded border border-line bg-surface px-2 py-1">[PROMO_BANNER: ${p.game.toUpperCase().replace(/-/g, '_')}]</span>
        </div>
        <div class="p-5">
          <h3 class="text-[15px] font-bold">${p.title}</h3>
          <p class="mt-2 min-h-[42px] text-[13px] leading-relaxed text-muted">${p.desc}</p>
          <p class="mt-2 font-pixel text-[10px] text-muted">📅 Berlaku s/d ${fmtDate(p.until)}</p>
        </div>
        <div class="flex items-center justify-between border-t border-line px-5 py-3.5">
          <button type="button" data-copy="${p.code}" title="Salin kode" class="rounded-md border border-line bg-sub px-2.5 py-1.5 font-pixel text-[11px] hover:bg-line/40">${p.code} ⧉</button>
          <a href="topup.html?game=${p.game}&promo=${p.code}" class="btn-pixel rounded-md bg-kanca-coral px-3.5 py-2 font-pixel text-[11px] font-bold text-navy">Pakai Promo ▸</a>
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
    const c = Reward.coins();
    $('#tiers').innerHTML = VOUCHER_TIERS.map((t, i) => {
      const hot = t.badge === 'POPULER';
      const can = c >= t.cost;
      return `<div class="relative rounded-xl border-2 p-5 ${hot ? 'border-kanca-coral bg-kanca-coral/10' : 'border-line bg-surface'}">
        ${t.badge ? `<span class="absolute -top-3 right-4 rounded px-2 py-0.5 font-pixel text-[10px] ${hot ? 'bg-kanca-coral text-navy' : 'bg-kanca-green text-white'}">${t.badge}</span>` : ''}
        <div class="flex items-center justify-between font-pixel text-[10px]"><span>● ${t.cost} KancaKoin</span><span class="${hot ? 'text-kanca-ember' : t.badge ? 'text-kanca-green' : 'text-muted'}">${t.tier}</span></div>
        <p class="mt-4 font-pixel text-xl">${i === 2 ? 'Potongan' : 'Diskon'} ${rupiah(t.amount)}</p>
        <p class="mt-3 min-h-[40px] text-[13px] text-muted">${t.note}</p>
        <div class="mt-4 border-t border-dashed border-line pt-4">
          <button type="button" data-redeem="${i}" ${can ? '' : 'disabled title="Saldo koin belum cukup"'} class="${hot ? 'btn-pixel bg-kanca-coral text-navy' : 'border border-line bg-surface hover:bg-sub'} h-10 w-full rounded-lg font-pixel text-[11px] font-bold disabled:cursor-not-allowed disabled:opacity-50">${can ? 'Tukar Koin' : 'Koin Belum Cukup'}</button>
        </div>
      </div>`;
    }).join('');
    $$('[data-redeem]').forEach((b) => b.addEventListener('click', () => redeem(Number(b.dataset.redeem))));
  }

  function renderVouchers() {
    const vs = Reward.vouchers();
    $('#v-count').textContent = `${vs.length} AKTIF`;
    $('#v-list').innerHTML = vs.length ? vs.map((v) => `
      <li class="flex items-center justify-between gap-3 rounded-lg border border-dashed border-kanca-coral/70 bg-kanca-coral/10 p-3">
        <span class="min-w-0"><b class="block font-pixel text-[13px]">Diskon ${rupiah(v.amount)}</b><span class="block text-[11px] text-muted">Min. transaksi ${rupiah(v.min)}${v.expiresAt ? ` · berlaku s/d ${fmtShort(v.expiresAt)}` : ''}</span></span>
        <a href="katalog.html" class="btn-pixel shrink-0 rounded-md bg-kanca-coral px-3 py-1.5 font-pixel text-[10px] font-bold text-navy">PAKAI</a>
      </li>`).join('') : '<li class="rounded-lg border border-dashed border-line py-6 text-center text-sm text-muted">Belum ada voucher. Tukar koinmu di atas.</li>';
    $('#owned').textContent = vs.length ? 'Voucher muncul otomatis di halaman top up saat checkout (satu voucher per transaksi).' : '';
  }

  function renderLog() {
    const label = { welcome: 'Bonus awal', purchase: 'Transaksi', referral: 'Referral', redeem: 'Tukar voucher', refund: 'Pengembalian' };
    const list = Reward.log().slice(0, 10);
    $('#coin-log').innerHTML = list.length ? list.map((e) => `
      <li class="flex items-center justify-between gap-3 py-2.5 text-[13px]">
        <span class="min-w-0"><b class="block truncate">${esc(e.note || label[e.type] || 'Koin')}</b><span class="block text-[11px] text-muted">${label[e.type] || 'Koin'} · ${fmtShort(e.t)}</span></span>
        <b class="shrink-0 font-mono ${e.amount > 0 ? 'text-kanca-green' : 'text-kanca-red'}">${e.amount > 0 ? '+' : ''}${e.amount}</b>
      </li>`).join('') : '<li class="py-6 text-center text-sm text-muted">Belum ada aktivitas koin.</li>';
  }

  function renderLevels() {
    const cur = Reward.level();
    $('#levels').innerHTML = LEVELS.map((l) => {
      const on = l.lv === cur.lv, done = l.lv < cur.lv;
      return `<div class="rounded-xl border-2 p-4 ${on ? 'border-kanca-coral bg-kanca-coral/10' : 'border-line bg-surface'}">
        <div class="flex justify-between font-pixel text-[10px]"><span>LEVEL ${l.lv}</span>${on ? '<span class="text-kanca-ember">KAMU DI SINI</span>' : done ? '<span class="text-kanca-green">TERBUKA ✓</span>' : ''}</div>
        <p class="mt-3 font-pixel text-lg">${l.name}</p>
        <p class="mt-1 text-[13px] text-muted">${l.min ? `Total ${l.min.toLocaleString('id-ID')} koin didapat` : 'Level awal untuk semua pemain'}</p>
        <p class="mt-3 text-[13px]">${l.bonus ? `<b>+${Math.round(l.bonus * 100)}%</b> bonus koin dari pembelian` : 'Koin standar dari pembelian'}</p>
      </div>`;
    }).join('');
  }

  function redeem(i) {
    const r = Reward.redeem(i);
    if (!r.ok) return toast(r.reason);
    toast(`Berhasil! Voucher ${rupiah(r.voucher.amount)} tersimpan.`);
    renderAll();
  }

  function renderAll() { renderWallet(); renderTiers(); renderVouchers(); renderLog(); renderLevels(); }
  window.addEventListener('kg-reward', renderAll); // ikut berubah bila koin berubah di tab lain
  renderAll(); renderTabs(); renderPromos();
})();