// KancaGem - halaman Top Up: pilih nominal, cek nickname (simulasi), hitung promo & KancaKoin
(() => {
  const slug = new URLSearchParams(location.search).get('game') || 'mobile-legends';
  const game = GAMES.find((g) => g.slug === slug);
  if (!game) {
    $('#topup-grid').classList.add('hidden');
    $('#game-head').classList.add('hidden');
    $('#not-found').classList.remove('hidden');
    return;
  }

  const form = GAME_FORMS[slug] || {};
  const products = productsFor(game);
  const tabNames = Object.keys(products);
  const gameName = form.full || game.name;

  const T = { tab: tabNames[0], item: null, pay: 'qris', promo: '', voucherId: '', verified: false, nick: '', server: '', phone: '', token: 0 };
  T.item = products[T.tab][0];

  const coins = () => Reward.coins();
  const money = (n) => (n < 0 ? '-' : '') + rupiah(Math.abs(n));

  /* ---------- Header game ---------- */
  document.title = `Top Up ${game.name} - KancaGem`;
  $('#crumb').innerHTML = `<a href="index.html" class="hover:text-ink">← Beranda</a> / <a href="index.html#katalog" class="hover:text-ink">Semua Game</a> / <b class="text-ink">${gameName}</b>`;
  const badge = (icon, tone, t) => `<span class="flex min-h-[52px] flex-1 items-center justify-center gap-3 rounded-md border-2 border-line bg-sub px-4 py-2 font-pixel text-[13px] font-semibold tracking-wide shadow-[2px_2px_0_rgb(1_22_56/.30)] sm:flex-none"><span class="grid h-9 w-9 shrink-0 place-items-center rounded ${tone} [&_.ico]:h-5 [&_.ico]:w-5">${icon}</span><span class="leading-tight">${t}</span></span>`;
  $('#game-head').innerHTML = `
    <div class="ph h-16 w-16 shrink-0 rounded-lg"><span class="ph-label">[${game.code}]</span></div>
    <div class="min-w-0 flex-1"><h1 class="text-xl font-extrabold sm:text-2xl font-pixel">${gameName}</h1><p class="text-xs text-muted">${game.dev}</p></div>
    <div class="flex w-full flex-wrap items-center gap-3 sm:ml-auto sm:w-auto sm:justify-end">${badge(ICON.zap, 'bg-kanca-lime text-navy', 'PROSES 1-3 MENIT')}${badge(ICON.lock, 'bg-royal-deep text-white', 'TANPA PASSWORD')}${badge(ICON.shield, 'bg-kanca-coral text-navy', 'GARANSI RESMI')}</div>`;
  $('#s-game').textContent = game.name;

  /* ---------- Stage 1: akun ---------- */
  const uid = $('#uid');
  const zoneWrap = $('#zone-wrap');
  const fieldCls = 'mt-2 h-11 w-full rounded-lg border-2 border-line bg-sub px-3 font-mono text-[12px] outline-none focus:border-kanca-coral';
  if (form.zone) {
    zoneWrap.innerHTML = `<label for="zone" class="font-pixel text-[10px] text-muted">SERVER / ZONE ID</label><input id="zone" maxlength="10" autocomplete="off" placeholder="Bebas, contoh: ${form.zoneHint || '2024'}" class="${fieldCls}" />`;
  } else if (form.server) {
    zoneWrap.innerHTML = `<label for="zone" class="font-pixel text-[10px] text-muted">SERVER</label><select id="zone" class="${fieldCls}">${form.server.map((s) => `<option>${s}</option>`).join('')}</select>`;
  } else {
    zoneWrap.remove();
    $('#account-fields').classList.remove('sm:grid-cols-[1.5fr_1fr]');
  }
  const zone = $('#zone');
  $('#hint').textContent = form.zone
    ? `*Mode demo: isi ID game dan Zone ID bebas (Zone ID boleh kosong).`
    : `*Mode demo: isi ID game bebas, nama akun tetap muncul otomatis.`;
  $('#help-1').textContent = form.zone ? 'Pastikan User ID dan Zone ID sudah tepat sesuai di aplikasi.' : 'Pastikan User ID sudah tepat sesuai di aplikasi.';

  const setVerify = (kind, html) => {
    const v = $('#verify');
    v.className = 'mt-3 rounded-lg px-3 py-2.5 text-[13px] ' + ({
      idle: 'bg-sub text-muted', busy: 'bg-sub text-muted', ok: 'bg-kanca-teal/10 text-ink', err: 'bg-kanca-red/10 text-kanca-red',
    })[kind];
    v.innerHTML = html;
  };

  function checkAccount() {
    const id = uid.value.trim();
    const z = zone ? zone.value.trim() : '';
    T.verified = false; T.nick = '';
    const token = ++T.token;
    if (!id) setVerify('idle', 'Isi ID akun (bebas) untuk dicek otomatis.');
    else {
      setVerify('busy', 'Memeriksa akun…');
      setTimeout(() => {
        if (token !== T.token) return; // input sudah berubah
        const sum = [...id].reduce((a, c) => a + c.charCodeAt(0), 0);
        T.nick = NICKNAMES[sum % NICKNAMES.length];
        T.verified = true;
        const nick = document.createElement('b');
        nick.className = 'text-kanca-teal';
        nick.textContent = T.nick;
        setVerify('ok', `✔ Akun terverifikasi: <span id="nick"></span>${form.zone ? (z ? ` (Zone: ${z})` : '') : z ? ` (${z})` : ''}`);
        $('#nick').replaceWith(nick);
        render();
      }, 600);
    }
    render();
  }
  uid.addEventListener('input', checkAccount);
  zone?.addEventListener('input', checkAccount);
  // Server dipilih otomatis (opsi pertama), jadi verifikasi tetap jalan saat ID diisi

  /* ---------- Stage 2: nominal ---------- */
  const tagCls = (t) => /^-/.test(t) ? 'bg-kanca-coral text-navy' : t === 'TOP SELLER' ? 'bg-kanca-teal/10 text-kanca-teal' : 'bg-sub text-muted';

  function renderTabs() {
    $('#tabs').innerHTML = tabNames.map((n) =>
      `<button type="button" data-tab="${n}" class="${n === T.tab ? 'chip-on' : 'bg-sub text-muted hover:text-ink'} shrink-0 rounded-md border border-transparent px-3 py-1.5 font-pixel text-[10px] uppercase">${n}</button>`).join('');
    $$('[data-tab]').forEach((b) => b.addEventListener('click', () => { T.tab = b.dataset.tab; T.item = null; render(); }));
  }

  function renderItems() {
    $('#items').innerHTML = products[T.tab].map((it, i) => {
      const on = T.item === it;
      return `<button type="button" data-i="${i}" class="relative rounded-lg border-2 p-3 text-left transition ${on ? 'border-kanca-coral bg-kanca-coral/20 shadow-[3px_3px_0_rgb(var(--ink))]' : 'border-transparent bg-sub hover:border-line'}">
        <span class="flex items-start justify-between">
          ${it.tag ? `<span class="rounded px-1.5 py-0.5 font-pixel text-[10px] ${tagCls(it.tag)}">${it.tag}</span>` : '<span></span>'}
          <span class="grid h-5 w-5 place-items-center rounded-full border-2 text-[11px] ${on ? 'border-royal-deep bg-royal-deep text-white' : 'border-line text-transparent'}">✓</span>
        </span>
        <span class="mt-2 block break-words text-sm font-bold sm:text-[15px]">${it.name}</span>
        <span class="block h-4 text-[11px] text-muted line-through">${it.was ? rupiah(it.was) : ''}</span>
        <span class="mt-2 flex items-end justify-between ${on ? 'bg-kanca-coral/30' : 'bg-surface/60'} -mx-1 rounded px-1 py-1.5">
          <span class="font-pixel text-[10px] text-muted">HARGA</span><span class="text-sm font-extrabold sm:text-lg font-mono">${rupiah(it.price)}</span>
        </span>
      </button>`;
    }).join('');
    $$('[data-i]').forEach((b) => b.addEventListener('click', () => { T.item = products[T.tab][b.dataset.i]; render(); }));
  }

  /* ---------- Stage 3: pembayaran ---------- */
  const promoRes = () => (T.promo && T.item ? calcPromo(T.promo, slug, T.item.price) : null);
  const promoDisc = () => { const r = promoRes(); return r && r.ok ? r.discount : 0; };
  const bonusCoin = () => { const r = promoRes(); return r && r.ok ? r.bonusCoin : 0; };
  const voucherDisc = () => {
    const v = Reward.vouchers().find((x) => x.id === T.voucherId);
    return v && T.item && T.item.price >= v.min ? v.amount : 0;
  };
  const discount = () => Math.min(T.item ? T.item.price : 0, promoDisc() + voucherDisc());
  const payOf = (id) => PAYMENTS.find((p) => p.id === id);

  function renderPay() {
    const base = T.item ? T.item.price - discount() : null;
    $('#pay-list').innerHTML = PAYMENTS.map((p) => {
      const on = T.pay === p.id;
      return `<button type="button" data-pay="${p.id}" class="flex w-full items-center gap-3 rounded-lg border-2 p-3 sm:gap-4 text-left transition ${on ? 'border-kanca-teal/70 bg-kanca-teal/10 shadow-[3px_3px_0_rgb(var(--ink))]' : 'border-transparent bg-sub hover:border-line'}">
        <span class="grid h-10 w-11 shrink-0 place-items-center rounded-md bg-surface font-pixel text-[10px] sm:h-11 sm:w-12 sm:text-[10px]">${p.short}</span>
        <span class="min-w-0 flex-1"><span class="flex flex-wrap items-center gap-2"><b class="text-sm sm:text-[15px]">${p.name}</b>${p.badge ? `<span class="rounded bg-kanca-teal px-1.5 py-0.5 font-pixel text-[10px] text-white">${p.badge}</span>` : ''}</span><span class="block truncate text-xs text-muted">${p.desc}</span></span>
        <span class="shrink-0 text-right"><span class="block font-pixel text-[10px] ${p.fee ? 'text-muted' : 'text-kanca-teal'}">${p.fee ? 'BIAYA: ' + rupiah(p.fee).toUpperCase() : 'FREE ADMIN'}</span><span class="text-lg font-extrabold ${on ? 'text-kanca-teal' : ''} font-mono">${base === null ? '-' : rupiah(base + p.fee)}</span></span>
      </button>`;
    }).join('');
    $$('[data-pay]').forEach((b) => b.addEventListener('click', () => { T.pay = b.dataset.pay; render(); }));
  }

  /* ---------- Ringkasan ---------- */
  function renderSummary() {
    const p = payOf(T.pay);
    const price = T.item ? T.item.price : 0;
    const disc = discount();
    const total = T.item ? price - disc + p.fee : 0;
    $('#s-uid').textContent = uid.value ? `${uid.value}${zone && zone.value ? ` (${zone.value})` : ''}` : '-';
    $('#s-item').textContent = T.item ? T.item.name : '-';
    $('#s-pay').textContent = p.short === 'QRIS' ? 'QRIS (Instan)' : p.name;
    $('#s-price').textContent = T.item ? rupiah(price) : '-';
    $('#s-disc').textContent = money(-disc);
    $('#s-fee').textContent = p.fee ? rupiah(p.fee) : 'GRATIS';
    $('#s-total').textContent = rupiah(total);
    $('#m-total').textContent = rupiah(total);
    $('#m-item').textContent = T.item ? T.item.name.toUpperCase() : 'PILIH NOMINAL';
    const est = Reward.estimate(total, bonusCoin());
    $('#s-coin').textContent = est.total;
    $('#s-balance').textContent = coins();
    const notes = [];
    if (est.levelBonus) notes.push(`bonus Level ${est.level.lv} +${est.levelBonus}`);
    if (est.promoBonus) notes.push(`bonus promo +${est.promoBonus}`);
    $('#s-coin-note').textContent = (notes.length ? `Sudah termasuk ${notes.join(' dan ')}. ` : '') + 'Tukar jadi voucher diskon di halaman Promo.';

    const msg = $('#promo-msg');
    const pr = promoRes();
    if (pr && pr.ok) {
      msg.className = 'mt-1.5 flex justify-between rounded bg-kanca-coral/30 px-3 py-1.5 font-pixel text-[10px]';
      msg.innerHTML = `<span>✓ Kode ${pr.promo.code}${pr.promo.percent ? ` (-${pr.promo.percent}%)` : ''}</span><span>${pr.discount ? money(-pr.discount) : '+' + pr.bonusCoin + ' KOIN'}</span>`;
    }

    // voucher hasil tukar KancaKoin
    const vs = Reward.vouchers();
    const fmtD = (t) => new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
    $('#voucher-wrap').classList.toggle('hidden', !vs.length);
    const sel = $('#voucher-select');
    sel.innerHTML = '<option value="">Tanpa voucher</option>' + vs.map((v) =>
      `<option value="${v.id}" ${T.item && T.item.price < v.min ? 'disabled' : ''}>Diskon ${rupiah(v.amount)} (min ${rupiah(v.min)}${v.expiresAt ? ' · s/d ' + fmtD(v.expiresAt) : ''})</option>`).join('');
    sel.value = vs.some((v) => v.id === T.voucherId && T.item && T.item.price >= v.min) ? T.voucherId : '';
    T.voucherId = sel.value;
    $('#promo-btn').textContent = T.promo ? 'LEPAS' : 'PAKAI';

    const walletOn = !!p.wallet;
    $('#wallet-wrap').classList.toggle('hidden', !walletOn);
    $('#wallet-label').textContent = 'NOMOR ' + p.short.replace('SPAY', 'SHOPEEPAY');
    const phoneOk = !walletOn || T.phone.length >= 1;
    const ready = T.verified && T.item && phoneOk;
    $('#pay-btn').disabled = !ready;
    $('#pay-hint').textContent = ready ? '' : !T.verified ? 'Isi ID akun dulu (bebas).' : !T.item ? 'Pilih nominal top up dulu.' : 'Isi nomor e-wallet dulu.';
  }

  function render() { renderTabs(); renderItems(); renderPay(); renderSummary(); }

  /* ---------- Promo ---------- */
  $('#promo-btn').addEventListener('click', () => {
    const msg = $('#promo-msg');
    if (T.promo) { T.promo = ''; $('#promo-input').value = ''; msg.classList.add('hidden'); return render(); }
    const code = $('#promo-input').value.trim().toUpperCase();
    const fail = (t) => { msg.className = 'mt-1.5 rounded bg-kanca-red/10 px-3 py-1.5 font-pixel text-[10px] text-kanca-red'; msg.textContent = t; };
    if (!code) return fail('Masukkan kode promo dulu.');
    if (!T.item) return fail('Pilih nominal dulu sebelum pakai kode.');
    const r = calcPromo(code, slug, T.item.price);
    if (!r.ok) return fail(r.reason);
    T.promo = code; $('#promo-input').value = code;
    render();
  });
  $('#wallet-no').addEventListener('input', (e) => { e.target.value = e.target.value.replace(/\D/g, ''); T.phone = e.target.value; renderSummary(); });
  $('#voucher-select').addEventListener('change', (e) => { T.voucherId = e.target.value; render(); });

  /* ---------- Bayar: simpan pesanan lalu ke invoice ---------- */
  $('#pay-btn').addEventListener('click', () => {
    if (!(T.verified && T.item)) return;
    const p = payOf(T.pay);
    const disc = discount();
    const voucher = voucherDisc() > 0 ? Reward.takeVoucher(T.voucherId) : null; // voucher sekali pakai; dikembalikan otomatis kalau pesanan kedaluwarsa
    const usedVoucher = voucher ? voucher.id : '';
    const rand = Array.from({ length: 8 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');
    const now = Date.now();
    const order = {
      id: 'KG-' + rand,
      game: game.name, slug,
      userId: uid.value.trim(), zone: zone ? zone.value.trim() : '', nickname: T.nick,
      item: T.item.name, price: T.item.price, discount: disc, fee: p.fee,
      total: T.item.price - disc + p.fee,
      method: p.name, promo: [promoRes() && promoRes().ok ? T.promo : '', usedVoucher ? 'VOUCHER KOIN' : ''].filter(Boolean).join(' + '),
      coin: Reward.estimate(T.item.price - disc + p.fee, bonusCoin()).total, bonusCoin: bonusCoin(), voucher,
      phone: p.wallet ? T.phone : '',
      // E-wallet: pembayaran langsung "diterima" (demo) dan invoice otomatis masuk layar memproses -> berhasil.
      // QRIS: tampil kode QR dulu, lalu tekan CEK STATUS PEMBAYARAN.
      status: p.wallet ? 'processing' : 'pending', processingAt: p.wallet ? now : 0, paidAt: p.wallet ? now : 0,
      createdAt: now, expiresAt: now + 15 * 60 * 1000,
    };
    try {
      const all = JSON.parse(localStorage.getItem('kg-orders') || '{}');
      all[order.id] = order;
      localStorage.setItem('kg-orders', JSON.stringify(all));
    } catch (e) {}
    $('#pay-btn').disabled = true;
    location.href = 'invoice.html?id=' + order.id;
  });

  render();
  const preset = new URLSearchParams(location.search).get('promo'); // dari tombol "Pakai Promo"
  if (preset) { $('#promo-input').value = preset.toUpperCase(); $('#promo-btn').click(); }
})();