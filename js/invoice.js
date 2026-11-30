// KancaGem - halaman invoice: QRIS, timer 15 menit, layar memproses, layar berhasil + hadiah KancaKoin
(() => {
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const readOrders = () => { try { return JSON.parse(localStorage.getItem('kg-orders') || '{}'); } catch (e) { return {}; } };
  const saveOrder = (o) => { try { const all = readOrders(); all[o.id] = o; localStorage.setItem('kg-orders', JSON.stringify(all)); } catch (e) {} };
  const normalize = (v) => v.trim().toUpperCase().replace(/^#/, '');
  const reduceMotion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fmtTime = (t) => new Date(t).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  const id = normalize(new URLSearchParams(location.search).get('id') || '');
  const get = () => readOrders()[id];
  const isExpired = (o) => o.status === 'pending' && Date.now() > o.expiresAt;
  const shortMethod = (o) => (PAYMENTS.find((p) => p.name === o.method) || {}).short || 'QRIS';

  /* ---------- Tahapan layar "memproses" ---------- */
  // [label, durasi ms, keterangan]. Total ±5,4 detik.
  const stagesFor = (o) => [['Pembayaran diterima', 1000, `${rupiah(o.total)} via ${shortMethod(o)}`], ['Memverifikasi akun ' + o.game, 1500, o.nickname ? 'Nickname: ' + o.nickname : ''], ['Mengirim item ke akun', 1900, o.item], ['Menambahkan KancaKoin', 1000, 'Hadiah transaksi']];

  /* ---------- QR (pola simulasi, bukan QRIS sungguhan) ---------- */
  function hash(str) { let h = 2166136261; for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  function qrSvg(seed, size = 25) {
    let s = hash(seed) || 1;
    const rnd = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
    const finder = (x, y) => (x < 8 && y < 8) || (x >= size - 8 && y < 8) || (x < 8 && y >= size - 8);
    let rects = '';
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      if (finder(x, y)) continue;
      if (rnd() > 0.5) rects += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
    }
    const box = (ox, oy) => `<path fill-rule="evenodd" d="M${ox} ${oy}h7v7h-7z M${ox + 1} ${oy + 1}v5h5v-5z"/><rect x="${ox + 2}" y="${oy + 2}" width="3" height="3"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -1 ${size + 2} ${size + 2}" shape-rendering="crispEdges"><rect x="-1" y="-1" width="${size + 2}" height="${size + 2}" fill="#fff"/><g fill="#141414">${rects}${box(0, 0)}${box(size - 7, 0)}${box(0, size - 7)}</g></svg>`;
  }

  /* ---------- Tampilan kosong / tidak ditemukan ---------- */
  function showEmpty(missingId) {
    $('#view-empty').classList.remove('hidden');
    if (missingId) $('#empty-msg').textContent = `Pesanan ${missingId} tidak ditemukan di perangkat ini. Periksa kembali kodenya.`;
    const list = Object.values(readOrders()).sort((a, b) => b.createdAt - a.createdAt).slice(0, 5);
    if (!list.length) return;
    $('#recent-orders').classList.remove('hidden');
    $('#recent-orders-list').innerHTML = list.map((o) => `
      <li><a href="invoice.html?id=${encodeURIComponent(o.id)}" class="flex items-center justify-between gap-3 py-2.5 text-[13px] hover:text-kanca-teal">
        <span><b class="font-pixel text-[11px]">${esc(o.id)}</b><span class="block text-xs text-muted">${esc(o.item)} · ${esc(o.game)}</span></span>
        <span class="font-semibold font-mono">${rupiah(o.total)}</span></a></li>`).join('');
  }

  /* ---------- Render pesanan ---------- */
  function showOrder(o) {
    $('#view-order').classList.remove('hidden');
    document.title = `Pesanan ${o.id} - KancaGem`;
    $('#crumb-id').textContent = '#' + o.id;
    $('#nmid').textContent = 'ID: NMID' + String(hash(o.id)).padStart(10, '0').slice(0, 12);
    $('#qr').innerHTML = qrSvg(o.id);
    $('#qr-amount').textContent = rupiah(o.total);
    $('#qr-note').textContent = o.fee ? `TERMASUK PPN • ADMIN ${rupiah(o.fee).toUpperCase()}` : 'TERMASUK PPN • TANPA BIAYA ADMIN';
    $('#accepts').innerHTML = ['QRIS', 'GoPay', 'DANA', 'OVO', 'ShopeePay', 'BCA', "Livin' Mandiri", 'BRImo']
      .map((p) => `<span class="rounded border border-line bg-surface px-2 py-1 font-pixel text-[10px]">${p}</span>`).join('');
    $('#wa-btn').href = 'https://wa.me/?text=' + encodeURIComponent('Halo KancaGem, saya butuh bantuan untuk pesanan ' + o.id);

    $('#copy-btn').addEventListener('click', async (e) => {
      const b = e.currentTarget;
      try { await navigator.clipboard.writeText(o.id); b.textContent = '✓ Tersalin'; } catch (err) { b.textContent = 'Salin manual: ' + o.id; }
      setTimeout(() => (b.textContent = '⧉ Salin No. Pesanan'), 1800);
    });

    $('#dl-btn').addEventListener('click', () => {
      const url = URL.createObjectURL(new Blob([qrSvg(o.id)], { type: 'image/svg+xml' }));
      const a = Object.assign(document.createElement('a'), { href: url, download: `QRIS-${o.id}.svg` });
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });

    // detail & rincian harga (nilai dari localStorage di-escape)
    const row = (k, v) => `<div class="flex items-center justify-between gap-4"><dt class="shrink-0 text-muted">${k}</dt><dd class="min-w-0 break-words text-right font-semibold">${v}</dd></div>`;
    $('#detail').innerHTML =
      row('Invoice ID', `<span class="rounded bg-sub px-2 py-1 font-pixel text-[11px]">#${esc(o.id)}</span>`) +
      row('Game Target', `${esc(o.game)}`) +
      row('User ID' + (o.zone ? ' / Zone ID' : ''), `<span class="font-pixel text-[12px] text-kanca-teal">${esc(o.userId)}</span>${o.zone ? ` <span class="font-pixel text-[11px] font-normal text-muted">(${esc(o.zone)})</span>` : ''}`) +
      row('Nickname Akun', esc(o.nickname || '-')) +
      row('Item Dipilih', `<span class="rounded bg-kanca-teal/10 px-2 py-1 text-kanca-teal">${esc(o.item)}</span>`) +
      row('Metode Pembayaran', esc(o.method)) +
      (o.phone ? row('Nomor E-Wallet', `<span class="font-mono text-[12px]">${esc(o.phone.length > 6 ? o.phone.slice(0, 4) + '•'.repeat(o.phone.length - 7) + o.phone.slice(-3) : o.phone)}</span>`) : '') +
      row('Waktu Dibuat', `<span class="font-pixel text-[11px] font-normal">${fmtTime(o.createdAt)} WIB</span>`);
    $('#money').innerHTML =
      row('Harga Normal', `<span class="font-pixel text-[12px] font-normal font-mono">${rupiah(o.price)}</span>`) +
      row(`Diskon Promo ${o.promo ? `<span class="ml-1 rounded bg-kanca-coral/30 px-1.5 py-0.5 font-pixel text-[10px] text-kanca-ember">${esc(o.promo)}</span>` : ''}`, `<span class="font-pixel text-[12px] font-normal text-kanca-ember">-${rupiah(o.discount)}</span>`) +
      row('Biaya Layanan Admin', `<span class="font-pixel text-[12px] font-normal text-kanca-teal font-mono">${o.fee ? rupiah(o.fee) : 'GRATIS'}</span>`) +
      `<div class="flex items-end justify-between border-t border-dashed border-line pt-4"><span class="font-pixel text-[10px] leading-tight text-muted">TOTAL TAGIHAN<br><span class="text-kanca-teal">TERMASUK PPN</span></span><span class="text-3xl font-extrabold font-mono">${rupiah(o.total)}</span></div>`;

    $('#check-btn').addEventListener('click', startPayment);
    $('#coin-box').addEventListener('click', (e) => { if (e.target.closest('[data-receipt]')) { const cur = get(); if (cur && cur.status === 'success') showSuccess(cur, false); } });
  }

  /* ---------- Status & timer ---------- */
  let expiryHandled = false;
  function tick() {
    const o = get();
    if (!o) return;
    const left = Math.max(0, o.expiresAt - Date.now());
    const live = o.status === 'pending' && left > 0;
    $('#timer').textContent = live ? String(Math.floor(left / 60000)).padStart(2, '0') + ':' + String(Math.floor((left % 60000) / 1000)).padStart(2, '0') : o.status === 'pending' ? '00:00' : '--:--';
    if (o.status === 'pending' && left === 0 && !expiryHandled) {
      expiryHandled = true;
      Reward.sweepExpired(); // kembalikan voucher yang terpakai di pesanan ini
      draw(get());
    }
  }

  function draw(o) {
    const expired = isExpired(o);
    const st = expired ? 'expired' : o.status;
    // stepper
    const defs = [['01. MENUNGGU BAYAR', 'Scan QRIS tersedia'], ['02. SEDANG DIPROSES', 'Verifikasi server game'], ['03. TOP UP BERHASIL', 'Item langsung masuk']];
    const cur = { pending: 0, processing: 1, success: 3, expired: 0 }[st];
    $('#steps').innerHTML = defs.map(([t, d], i) => {
      const done = i < cur, active = i === cur;
      const bad = expired && i === 0;
      const box = bad ? 'border-kanca-red bg-kanca-red/10' : active ? 'border-kanca-teal bg-kanca-teal/10' : done ? 'border-kanca-green/40 bg-kanca-green/10' : 'border-line bg-sub opacity-60';
      const dot = bad ? 'bg-kanca-red text-white' : active ? 'bg-kanca-teal text-white' : done ? 'bg-kanca-green text-white' : 'bg-sub text-muted';
      return `<div class="flex items-center gap-3 rounded-lg border-2 px-3 py-2.5 ${box}"><span class="grid h-8 w-8 shrink-0 place-items-center rounded-full font-pixel text-xs ${dot}">${done ? '✓' : bad ? '!' : i + 1}</span><span><b class="block font-pixel text-[11px]">${bad ? '01. WAKTU HABIS' : t}</b><span class="font-pixel text-[10px] ${active && !bad ? 'text-kanca-teal' : 'text-muted'}">${bad ? 'Buat pesanan baru' : d}</span></span></div>`;
    }).join('');

    // chip status
    const chip = { pending: ['LIVE_STATUS', 'border-kanca-green/50 bg-kanca-green/10 text-kanca-green'], processing: ['PROCESSING', 'border-kanca-teal/50 bg-kanca-teal/10 text-kanca-teal'], success: ['SUCCESS', 'border-kanca-green/50 bg-kanca-green/10 text-kanca-green'], expired: ['EXPIRED', 'border-kanca-red/50 bg-kanca-red/10 text-kanca-red'] }[st];
    $('#live').textContent = chip[0]; $('#live').className = 'rounded border px-2 py-0.5 font-pixel text-[10px] ' + chip[1];

    // QR overlay
    const ov = $('#qr-overlay');
    const msg = { expired: 'KODE KEDALUWARSA', processing: 'PEMBAYARAN DITERIMA', success: 'LUNAS ✓' }[st];
    ov.classList.toggle('hidden', !msg); ov.classList.toggle('grid', !!msg);
    $('#qr-overlay-text').textContent = msg || '';

    // Kotak KancaKoin
    if (st === 'success') {
      const r = o.reward || Reward.grant(o.id) || { total: o.coin || 0 };
      $('#coin-box').innerHTML = `<p class="font-pixel text-[10px]">+${r.total} KANCAKOIN SUDAH MASUK</p><p class="mt-0.5 text-muted">Saldo KancaKoin kamu sekarang <b class="text-ink">${Reward.coins().toLocaleString('id-ID')}</b> koin (Level ${Reward.level().lv} ${Reward.level().name}).</p><button type="button" data-receipt class="mt-2 rounded-md border border-line bg-surface px-3 py-1.5 font-pixel text-[10px] hover:bg-sub">LIHAT STRUK &amp; HADIAH</button>`;
    } else if (st === 'expired') {
      $('#coin-box').innerHTML = `<p class="font-pixel text-[10px]">PESANAN KEDALUWARSA</p><p class="mt-0.5 text-muted">${o.voucher ? 'Voucher yang kamu pakai sudah dikembalikan ke dompet. ' : ''}Tidak ada koin yang diberikan untuk pesanan ini.</p>`;
    } else {
      const est = Reward.estimate(o.total, o.bonusCoin !== undefined ? o.bonusCoin : Math.max(0, (o.coin || 0) - Math.floor(o.total / COIN_RATE)));
      $('#coin-box').innerHTML = `<p class="font-pixel text-[10px]">ESTIMASI +${est.total} KANCAKOIN</p><p class="mt-0.5 text-muted">Masuk otomatis setelah pembayaran berhasil${est.levelBonus ? ` (termasuk bonus Level ${est.level.lv} +${est.levelBonus})` : ''}. Tukar jadi voucher diskon di halaman Promo.</p>`;
    }

    // tombol
    const btn = $('#check-btn');
    btn.disabled = st !== 'pending';
    btn.textContent = { pending: 'CEK STATUS PEMBAYARAN ⟳', processing: 'SEDANG DIPROSES…', success: 'TOP UP BERHASIL ✓', expired: 'PESANAN KEDALUWARSA' }[st];
    $('#check-note').innerHTML = st === 'expired' ? '<a href="index.html#katalog" class="font-semibold text-kanca-teal underline">Buat pesanan baru</a>' : st === 'success' ? 'Item sudah dikirim ke akun game kamu.' : st === 'processing' ? 'Pembayaran diterima, sedang diproses…' : 'Mode simulasi: tombol ini menganggap pembayaran QRIS sudah diterima.';
  }

  /* ---------- Layar overlay (memproses & berhasil) ---------- */
  const overlay = () => $('#pay-overlay');
  function openOverlay() {
    const ov = overlay();
    ov.classList.add('open'); document.body.classList.add('pay-lock');
  }
  function closeOverlay() {
    const ov = overlay();
    ov.classList.remove('open'); ov.innerHTML = ''; document.body.classList.remove('pay-lock');
  }

  let procTimer = null;
  function renderProcessing(o) {
    overlay().innerHTML = `
      <div class="pay-panel pxl-card kg-rise p-6 text-center">
        <div class="${reduceMotion() ? '' : 'kg-bob'} inline-block">${logoMark(64)}</div>
        <h2 id="pay-title" class="mt-4 font-pixel text-lg">MEMPROSES PEMBAYARAN</h2>
        <p class="mt-1 text-[13px] text-muted">Jangan tutup halaman ini. Biasanya selesai dalam beberapa detik.</p>
        <div id="pp-bar" class="pix-bar mt-5" aria-hidden="true">${'<i></i>'.repeat(12)}</div>
        <p class="mt-1 text-right font-pixel text-[10px] text-muted"><span id="pp-pct">0</span>%</p>
        <ul id="pp-stages" class="mt-3 space-y-2 text-left"></ul>
        <p class="mt-4 rounded-lg bg-sub px-3 py-2 font-pixel text-[10px] text-muted">#${esc(o.id)} · ${rupiah(o.total)}</p>
      </div>`;
  }

  function updateProcessing(o, elapsed) {
    const stages = stagesFor(o);
    const total = stages.reduce((a, s) => a + s[1], 0);
    const pct = Math.min(100, Math.round((elapsed / total) * 100));
    const bar = $$('#pp-bar i');
    bar.forEach((b, n) => b.classList.toggle('on', n < Math.round((pct / 100) * bar.length)));
    $('#pp-pct').textContent = pct;
    let acc = 0;
    $('#pp-stages').innerHTML = stages.map(([label, dur, sub]) => {
      const start = acc; acc += dur;
      const state = elapsed >= acc ? 'done' : elapsed >= start ? 'active' : 'wait';
      const icon = state === 'done' ? '<span class="grid h-6 w-6 shrink-0 place-items-center rounded bg-kanca-green font-pixel text-[11px] text-white">✓</span>'
        : state === 'active' ? `<span class="${reduceMotion() ? '' : 'kg-blink'} grid h-6 w-6 shrink-0 place-items-center rounded bg-kanca-teal font-pixel text-[11px] text-white">▮</span>`
        : '<span class="grid h-6 w-6 shrink-0 place-items-center rounded border border-line bg-sub font-pixel text-[11px] text-muted">○</span>';
      return `<li class="flex items-center gap-3 ${state === 'wait' ? 'opacity-55' : ''}">${icon}<span class="min-w-0"><b class="block text-[13px]">${esc(label)}${state === 'active' ? '…' : ''}</b>${sub ? `<span class="block truncate text-[11px] text-muted">${esc(sub)}</span>` : ''}</span></li>`;
    }).join('');
  }

  function runProcessing(o) {
    renderProcessing(o); openOverlay();
    clearInterval(procTimer);
    const total = stagesFor(o).reduce((a, s) => a + s[1], 0);
    const step = () => {
      const cur = get();
      if (!cur) return clearInterval(procTimer);
      if (cur.status === 'success') { clearInterval(procTimer); closeOverlay(); draw(cur); return showSuccess(cur, false); } // diselesaikan di tab lain
      const elapsed = Date.now() - (cur.processingAt || Date.now());
      updateProcessing(cur, elapsed);
      if (elapsed >= total) { clearInterval(procTimer); finish(); }
    };
    procTimer = setInterval(step, 120); step();
    $('#pay-overlay').focus({ preventScroll: true });
  }

  function startPayment() {
    const o = get();
    if (!o || o.status !== 'pending' || isExpired(o)) return;
    const btn = $('#check-btn');
    btn.disabled = true; btn.textContent = 'MENGECEK…';
    setTimeout(() => {
      const cur = get();
      if (!cur || cur.status !== 'pending' || isExpired(cur)) return draw(cur || o);
      cur.status = 'processing'; cur.processingAt = Date.now(); cur.paidAt = cur.processingAt;
      saveOrder(cur); draw(cur); runProcessing(cur);
    }, 900);
  }

  function finish() {
    const o = get();
    if (!o || o.status === 'success') return;
    o.status = 'success'; o.finishedAt = Date.now();
    saveOrder(o);
    Reward.grant(o.id); // koin masuk sekali saja (idempoten)
    const done = get();
    draw(done); showSuccess(done, true);
  }

  function confettiHtml() {
    if (reduceMotion()) return '';
    const colors = ['#0D21A1', '#EEC643', '#011638', '#4B63DE', '#F6DD83', '#1B7F52'];
    return '<div class="confetti" aria-hidden="true">' + Array.from({ length: 30 }, (_, i) => {
      const dx = Math.round((Math.random() - 0.5) * 220), rot = Math.round(Math.random() * 720 - 360);
      return `<i style="left:${Math.round(Math.random() * 100)}%;background:${colors[i % colors.length]};--dx:${dx}px;--rot:${rot}deg;--d:${(2.2 + Math.random() * 1.6).toFixed(2)}s;--delay:${(Math.random() * 0.6).toFixed(2)}s"></i>`;
    }).join('') + '</div>';
  }

  function showSuccess(o, fresh) {
    clearInterval(procTimer);
    const r = o.reward || Reward.grant(o.id) || { base: o.coin || 0, levelBonus: 0, promoBonus: 0, total: o.coin || 0 };
    const lv = Reward.level();
    const goal = Reward.nextGoal();
    const rowSm = (k, v) => `<div class="flex justify-between gap-4"><dt class="text-muted">${k}</dt><dd class="min-w-0 break-words text-right font-semibold">${v}</dd></div>`;
    const brk = (k, v) => `<div class="flex justify-between"><span class="text-muted">${k}</span><b class="font-mono">+${v}</b></div>`;
    const lvBlock = lv.next
      ? `<div class="mt-3 flex justify-between font-pixel text-[10px]"><span>LEVEL ${lv.lv} ${lv.name}</span><span class="text-muted">${lv.life.toLocaleString('id-ID')} / ${lv.next.min.toLocaleString('id-ID')}</span></div>
         <div class="mt-1.5 h-2.5 overflow-hidden rounded-full bg-kanca-coral/30"><div class="h-full rounded-full bg-kanca-coral" style="width:${Math.round(lv.progress * 100)}%"></div></div>
         <p class="mt-1.5 text-[12px] text-muted">${lv.remaining.toLocaleString('id-ID')} koin lagi menuju Level ${lv.next.lv} ${lv.next.name} (bonus koin +${Math.round(lv.next.bonus * 100)}%).</p>`
      : `<p class="mt-3 font-pixel text-[10px]">LEVEL ${lv.lv} ${lv.name} · LEVEL MAKSIMAL</p><p class="mt-1 text-[12px] text-muted">Bonus koin +${Math.round(lv.bonus * 100)}% aktif di semua pembelian.</p>`;
    const goalTxt = [goal.best ? `Saldo cukup untuk tukar voucher ${rupiah(goal.best.amount)}.` : '', goal.upcoming ? `Tinggal ${goal.missing.toLocaleString('id-ID')} koin lagi untuk voucher ${rupiah(goal.upcoming.amount)}.` : ''].filter(Boolean).join(' ');
    const back = 'topup.html?game=' + encodeURIComponent(o.slug);

    overlay().innerHTML = (fresh ? confettiHtml() : '') + `
      <div class="pay-panel space-y-4 py-2">
        <section class="pxl-card p-6 text-center ${fresh ? 'kg-rise' : ''}">
          <div class="${fresh && !reduceMotion() ? 'kg-pop' : ''} mx-auto grid h-20 w-20 place-items-center rounded-2xl bg-kanca-green font-pixel text-4xl text-white" style="box-shadow:0 4px 0 rgb(0 0 0 / .2)">✓</div>
          <p class="mt-4 font-pixel text-[10px] text-kanca-green">PEMBAYARAN BERHASIL</p>
          <h2 id="pay-title" class="mt-1 font-pixel text-xl">TOP UP BERHASIL!</h2>
          <p class="mt-2 text-[13px] text-muted"><b class="text-ink">${esc(o.item)}</b> sudah dikirim ke akun <b class="text-ink">${esc(o.nickname || o.userId)}</b> di ${esc(o.game)}.</p>
          <dl class="mt-4 space-y-1.5 rounded-lg border border-dashed border-line bg-sub p-3 text-left text-[12px]">
            ${rowSm('Invoice', `<span class="font-pixel text-[11px]">#${esc(o.id)}</span>`)}
            ${rowSm('User ID' + (o.zone ? ' (Zone)' : ''), esc(o.userId) + (o.zone ? ` (${esc(o.zone)})` : ''))}
            ${rowSm('Item', esc(o.item))}
            ${rowSm('Metode', esc(shortMethod(o)))}
            ${rowSm('Total dibayar', `<span class="font-mono">${rupiah(o.total)}</span>`)}
            ${rowSm('Selesai', `${fmtTime(o.finishedAt || Date.now())} WIB`)}
          </dl>
        </section>

        <section class="pxl-card grad-soft border-kanca-coral/70 p-5 ${fresh ? 'kg-rise' : ''}" style="${fresh ? 'animation-delay:.25s' : ''}">
          <div class="flex items-center justify-between gap-2"><p class="font-pixel text-[11px] text-kanca-ember">HADIAH KANCAKOIN</p><span class="rounded border border-kanca-coral bg-kanca-coral/30 px-2 py-0.5 font-pixel text-[10px]">LEVEL ${lv.lv}</span></div>
          <p class="mt-2 flex items-baseline gap-2"><span class="font-pixel text-4xl">+<span id="sc-count">${fresh ? 0 : r.total}</span></span><span class="font-pixel text-[11px] text-kanca-ember">KOIN</span></p>
          <div class="mt-3 space-y-1 border-t border-line pt-3 text-[12px]">
            ${brk('Dari pembelian', r.base)}
            ${r.levelBonus ? brk(`Bonus Level ${r.levelBefore || lv.lv}`, r.levelBonus) : ''}
            ${r.promoBonus ? brk('Bonus promo', r.promoBonus) : ''}
            <div class="flex justify-between border-t border-dashed border-line pt-1.5"><span class="text-muted">Saldo sekarang</span><b class="font-mono">${Reward.coins().toLocaleString('id-ID')} koin</b></div>
          </div>
          ${r.levelUp ? `<p class="mt-3 rounded-lg border border-kanca-green/50 bg-kanca-green/10 px-3 py-2 font-pixel text-[11px] text-kanca-green">▲ LEVEL UP! Kamu naik ke Level ${r.levelAfter}. Bonus koin makin besar.</p>` : ''}
          ${lvBlock}
          ${goalTxt ? `<p class="mt-3 rounded-lg bg-surface/70 px-3 py-2 text-[12px]">${goalTxt}</p>` : ''}
        </section>

        <div class="grid grid-cols-2 gap-2">
          <a href="promo.html#kancakoin" class="btn-pixel flex h-11 items-center justify-center rounded-lg border border-line bg-surface font-pixel text-[11px] font-bold hover:bg-sub">TUKAR KOIN</a>
          <a href="${back}" class="btn-pixel flex h-11 items-center justify-center rounded-lg bg-kanca-coral font-pixel text-[11px] font-bold text-navy">TOP UP LAGI</a>
        </div>
        <button id="sc-close" type="button" class="h-11 w-full rounded-lg border border-line bg-surface font-pixel text-[11px] hover:bg-sub">LIHAT INVOICE</button>
      </div>`;
    openOverlay();
    $('#sc-close').addEventListener('click', closeOverlay);
    $('#sc-close').focus({ preventScroll: true });
    overlay().scrollTop = 0;

    // hitung naik: 0 -> total koin
    if (fresh && r.total > 0 && !reduceMotion()) {
      const t0 = performance.now(), dur = 900, el = $('#sc-count');
      const f = (now) => {
        const p = Math.min(1, (now - t0) / dur);
        if (el.isConnected) el.textContent = Math.round(r.total * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(f);
      };
      requestAnimationFrame(f);
    } else if (fresh) $('#sc-count').textContent = r.total;
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay().classList.contains('open') && $('#sc-close')) closeOverlay(); // layar memproses tidak bisa ditutup
  });
  overlay().addEventListener('click', (e) => { if (e.target === overlay() && $('#sc-close')) closeOverlay(); });

  /* ---------- Mulai ---------- */
  function start() {
    // Form lacak (ada di dua tampilan)
    $$('.track-form').forEach((f) => f.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = normalize($('.track-input', f).value);
      if (v) location.href = 'invoice.html?id=' + encodeURIComponent(v);
    }));

    const order = id ? get() : null;
    if (!order) return showEmpty(id);
    showOrder(order);
    tick(); draw(get());
    setInterval(tick, 1000);
    if (order.status === 'processing') {
      if (!order.processingAt) { order.processingAt = Date.now(); saveOrder(order); }
      runProcessing(order); // lanjutkan dari tahap terakhir bila halaman dimuat ulang
    }
  }
  start();
})();