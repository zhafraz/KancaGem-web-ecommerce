// KancaGem - halaman invoice: QRIS, timer 15 menit, status pesanan & lacak invoice
(() => {
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const readOrders = () => { try { return JSON.parse(localStorage.getItem('kg-orders') || '{}'); } catch (e) { return {}; } };
  const saveOrder = (o) => { try { const all = readOrders(); all[o.id] = o; localStorage.setItem('kg-orders', JSON.stringify(all)); } catch (e) {} };
  const getCoins = () => { try { return Number(localStorage.getItem('kg-coins')) || 0; } catch (e) { return 0; } };
  const normalize = (v) => v.trim().toUpperCase().replace(/^#/, '');

  // Form lacak (ada di dua tampilan)
  $$('.track-form').forEach((f) => f.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = normalize($('.track-input', f).value);
    if (v) location.href = 'invoice.html?id=' + encodeURIComponent(v);
  }));

  const id = normalize(new URLSearchParams(location.search).get('id') || '');
  const order = id ? readOrders()[id] : null;

  if (!order) return showEmpty(id);
  showOrder(order);

  /* ---------- Tampilan kosong / tidak ditemukan ---------- */
  function showEmpty(missingId) {
    $('#view-empty').classList.remove('hidden');
    if (missingId) $('#empty-msg').textContent = `Pesanan ${missingId} tidak ditemukan di perangkat ini. Periksa kembali kodenya.`;
    const list = Object.values(readOrders()).sort((a, b) => b.createdAt - a.createdAt).slice(0, 5);
    if (!list.length) return;
    $('#recent-orders').classList.remove('hidden');
    $('#recent-orders-list').innerHTML = list.map((o) => `
      <li><a href="invoice.html?id=${encodeURIComponent(o.id)}" class="flex items-center justify-between gap-3 py-2.5 text-[13px] hover:text-kanca-blue">
        <span><b class="font-pixel text-[11px]">${esc(o.id)}</b><span class="block text-xs text-muted">${esc(o.item)} · ${esc(o.game)}</span></span>
        <span class="font-semibold">${rupiah(o.total)}</span></a></li>`).join('');
  }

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
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -1 ${size + 2} ${size + 2}" shape-rendering="crispEdges"><rect x="-1" y="-1" width="${size + 2}" height="${size + 2}" fill="#fff"/><g fill="#0F172A">${rects}${box(0, 0)}${box(size - 7, 0)}${box(0, size - 7)}</g></svg>`;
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
      .map((p) => `<span class="rounded border border-line bg-surface px-2 py-1 font-pixel text-[9px]">${p}</span>`).join('');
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
    const when = new Date(o.createdAt).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    $('#detail').innerHTML =
      row('Invoice ID', `<span class="rounded bg-sub px-2 py-1 font-pixel text-[11px]">#${esc(o.id)}</span>`) +
      row('Game Target', `${esc(o.game)}`) +
      row('User ID' + (o.zone ? ' / Zone ID' : ''), `<span class="font-pixel text-[12px] text-kanca-blue">${esc(o.userId)}</span>${o.zone ? ` <span class="font-pixel text-[11px] font-normal text-muted">(${esc(o.zone)})</span>` : ''}`) +
      row('Nickname Akun', esc(o.nickname || '-')) +
      row('Item Dipilih', `<span class="rounded bg-kanca-blue/10 px-2 py-1 text-kanca-blue">${esc(o.item)}</span>`) +
      row('Metode Pembayaran', esc(o.method)) +
      row('Waktu Dibuat', `<span class="font-pixel text-[11px] font-normal">${when} WIB</span>`);
    $('#money').innerHTML =
      row('Harga Normal', `<span class="font-pixel text-[12px] font-normal">${rupiah(o.price)}</span>`) +
      row(`Diskon Promo ${o.promo ? `<span class="ml-1 rounded bg-kanca-yellow/30 px-1.5 py-0.5 font-pixel text-[9px] text-kanca-orange">${esc(o.promo)}</span>` : ''}`, `<span class="font-pixel text-[12px] font-normal text-kanca-orange">-${rupiah(o.discount)}</span>`) +
      row('Biaya Layanan Admin', `<span class="font-pixel text-[12px] font-normal text-kanca-blue">${rupiah(o.fee)}</span>`) +
      `<div class="flex items-end justify-between border-t border-dashed border-line pt-4"><span class="font-pixel text-[10px] leading-tight text-muted">TOTAL TAGIHAN<br><span class="text-kanca-blue">TERMASUK PPN</span></span><span class="text-3xl font-extrabold">${rupiah(o.total)}</span></div>`;

    tick(); draw(o);
    setInterval(() => { tick(); }, 1000);
    $('#check-btn').addEventListener('click', () => pay(o));
    if (o.status === 'processing') setTimeout(() => finish(o), 2500);
  }

  /* ---------- Status & timer ---------- */
  const isExpired = (o) => o.status === 'pending' && Date.now() > o.expiresAt;

  function tick() {
    const o = readOrders()[id];
    const left = Math.max(0, o.expiresAt - Date.now());
    const live = o.status === 'pending' && left > 0;
    $('#timer').textContent = live ? String(Math.floor(left / 60000)).padStart(2, '0') + ':' + String(Math.floor((left % 60000) / 1000)).padStart(2, '0') : o.status === 'pending' ? '00:00' : '--:--';
    if (o.status === 'pending' && left === 0 && !$('#qr-overlay').dataset.done) { $('#qr-overlay').dataset.done = '1'; draw(o); }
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
      const box = bad ? 'border-kanca-red bg-kanca-red/10' : active ? 'border-kanca-blue bg-kanca-blue/10' : done ? 'border-kanca-green/40 bg-kanca-green/10' : 'border-line bg-sub opacity-60';
      const dot = bad ? 'bg-kanca-red text-white' : active ? 'bg-kanca-blue text-white' : done ? 'bg-kanca-green text-white' : 'bg-line text-muted';
      return `<div class="flex items-center gap-3 rounded-lg border-2 px-3 py-2.5 ${box}"><span class="grid h-8 w-8 shrink-0 place-items-center rounded-full font-pixel text-xs ${dot}">${done ? '✓' : bad ? '!' : i + 1}</span><span><b class="block font-pixel text-[11px]">${bad ? '01. WAKTU HABIS' : t}</b><span class="font-pixel text-[10px] ${active && !bad ? 'text-kanca-blue' : 'text-muted'}">${bad ? 'Buat pesanan baru' : d}</span></span></div>`;
    }).join('');

    // chip status
    const chip = { pending: ['LIVE_STATUS', 'border-kanca-green/50 bg-kanca-green/10 text-kanca-green'], processing: ['PROCESSING', 'border-kanca-blue/50 bg-kanca-blue/10 text-kanca-blue'], success: ['SUCCESS', 'border-kanca-green/50 bg-kanca-green/10 text-kanca-green'], expired: ['EXPIRED', 'border-kanca-red/50 bg-kanca-red/10 text-kanca-red'] }[st];
    $('#live').textContent = chip[0]; $('#live').className = 'rounded border px-2 py-0.5 font-pixel text-[10px] ' + chip[1];

    // QR overlay
    const ov = $('#qr-overlay');
    const msg = { expired: 'KODE KEDALUWARSA', processing: 'PEMBAYARAN DITERIMA', success: 'LUNAS ✓' }[st];
    ov.classList.toggle('hidden', !msg); ov.classList.toggle('grid', !!msg);
    $('#qr-overlay-text').textContent = msg || '';

    // KancaKoin
    $('#coin-box').innerHTML = st === 'success'
      ? `<p class="font-pixel text-[10px]">+${o.coin} KANCAKOIN SUDAH MASUK</p><p class="mt-0.5 text-muted">Saldo KancaKoin kamu sekarang <b class="text-ink">${getCoins()}</b> koin.</p>`
      : `<p class="font-pixel text-[10px]">ESTIMASI +${o.coin} KANCAKOIN</p><p class="mt-0.5 text-muted">Dapat digunakan langsung sebagai saldo diskon pada transaksi top-up berikutnya.</p>`;

    // tombol
    const btn = $('#check-btn');
    btn.disabled = st !== 'pending';
    btn.textContent = { pending: 'CEK STATUS PEMBAYARAN ⟳', processing: 'SEDANG DIPROSES…', success: 'TOP UP BERHASIL ✓', expired: 'PESANAN KEDALUWARSA' }[st];
    $('#check-note').innerHTML = st === 'expired' ? '<a href="index.html#katalog" class="font-semibold text-kanca-blue underline">Buat pesanan baru</a>' : st === 'success' ? 'Item sudah dikirim ke akun game kamu.' : 'Mode simulasi: tombol ini menganggap pembayaran QRIS sudah diterima.';
  }

  function pay(o) {
    if (o.status !== 'pending' || isExpired(o)) return;
    const btn = $('#check-btn');
    btn.disabled = true; btn.textContent = 'MENGECEK…';
    setTimeout(() => {
      o.status = 'processing'; saveOrder(o); draw(o);
      setTimeout(() => finish(o), 2500);
    }, 1200);
  }

  function finish(o) {
    if (o.status === 'success') return;
    o.status = 'success';
    if (!o.coinGranted) {
      o.coinGranted = true;
      try { localStorage.setItem('kg-coins', String(getCoins() + o.coin)); } catch (e) {}
    }
    saveOrder(o); draw(o);
  }
})();
