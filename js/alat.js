// KancaGem - Alat Pemain: kalkulator winrate, K/D & booyah, spin, nominal, langganan
(() => {
  const PASSES = [['Weekly Diamond Pass', 28500, 7, 32000], ['Twilight Pass', 145000, 30, 150000], ['Starlight Member', 148000, 30, 155000], ['Starlight Member Plus', 295000, 30, 310000]];
  const fmt = (n, d = 2) => Number(n).toLocaleString('id-ID', { maximumFractionDigits: d });
  const row = (k, v, hi) => `<div class="flex items-center justify-between gap-3 border-b border-line/60 py-2 last:border-0"><span class="text-muted">${k}</span><b class="${hi ? 'text-kanca-teal text-lg' : ''}">${v}</b></div>`;
  const TOOLS = {
    winrate: { t: 'Kalkulator Winrate', d: 'Berapa win beruntun yang dibutuhkan untuk mencapai target winrate.',
      f: [['m', 'Total match', 200], ['r', 'Winrate sekarang (%)', 50], ['g', 'Target winrate (%)', 60]],
      run: (v) => {
        if (v.m <= 0 || v.r > 100 || v.g > 100) return 'Isi total match &gt; 0 dan winrate 0–100%.';
        if (v.g >= 100) return row('Hasil', 'Mustahil (target 100% tidak bisa dicapai kalau pernah kalah)');
        const w = (v.m * v.r) / 100, n = v.g <= v.r ? 0 : Math.ceil((v.g * v.m - 100 * w) / (100 - v.g));
        return row('Win saat ini', fmt(w, 0)) + row('Win beruntun dibutuhkan', n ? n + ' win' : 'Sudah tercapai', true) + row('Winrate akhir', fmt(((w + n) / (v.m + n)) * 100) + '%');
      } },
    kd: { t: 'Kalkulator K/D & Booyah', d: 'Hitung rasio K/D, rata-rata kill, dan persentase booyah/menang.',
      f: [['k', 'Total kill', 1200], ['d', 'Total death', 400], ['m', 'Total match', 500], ['w', 'Total booyah/menang', 60], ['g', 'Target K/D', 3.5]],
      run: (v) => {
        if (v.m <= 0) return 'Isi total match &gt; 0.';
        const kd = v.d ? v.k / v.d : v.k, need = Math.max(0, Math.ceil(v.g * v.d - v.k));
        return row('K/D', fmt(kd), true) + row('Rata-rata kill / match', fmt(v.k / v.m)) + row('Booyah rate', fmt((v.w / v.m) * 100) + '%') + row('Kill tambahan ke target K/D', need ? need + ' kill (tanpa tambahan death)' : 'Sudah tercapai');
      } },
    spin: { t: 'Kalkulator Spin & Event', d: 'Peluang mendapat item langka dan estimasi biaya dari rate drop.',
      f: [['p', 'Rate drop per spin (%)', 0.6], ['n', 'Jumlah spin', 90], ['c', 'Harga per spin (Rp)', 1600]],
      run: (v) => {
        if (v.p <= 0 || v.p >= 100) return 'Rate drop harus di antara 0 dan 100%.';
        const q = 1 - v.p / 100, need = (c) => Math.ceil(Math.log(1 - c) / Math.log(q));
        return row(`Peluang dapat ≥1 dalam ${fmt(v.n, 0)} spin`, fmt((1 - Math.pow(q, v.n)) * 100) + '%', true) + row('Biaya spin kamu', rupiah(v.n * v.c)) +
          [0.5, 0.9, 0.99].map((c) => row(`Spin untuk peluang ${c * 100}%`, `${need(c)} spin · ${rupiah(need(c) * v.c)}`)).join('');
      } },
    nominal: { t: 'Kalkulator Nominal', d: 'Cari paket terbesar yang muat di budget dan paket paling hemat per unit.',
      f: [['game', 'Game', 'mobile-legends', 'select', GAMES.map((g) => [g.slug, g.name])], ['b', 'Budget (Rp)', 50000]],
      run: (v) => {
        const g = GAMES.find((x) => x.slug === v.game);
        const items = Object.values(productsFor(g)).flat().filter((i) => /^\d/.test(i.name)).map((i) => ({ ...i, u: parseFloat(i.name) }));
        if (!items.length) return 'Game ini belum punya paket bernominal.';
        const best = items.reduce((a, b) => (b.price / b.u < a.price / a.u ? b : a));
        const fit = items.filter((i) => i.price <= v.b).sort((a, b) => b.price - a.price)[0];
        return (fit ? row('Paket terbesar yang muat', `${fit.name} · ${rupiah(fit.price)}`, true) + row('Sisa budget', rupiah(v.b - fit.price)) : row('Hasil', 'Budget belum cukup untuk paket termurah')) +
          row('Paling hemat per unit', `${best.name} (${rupiah(Math.round(best.price / best.u))}/unit)`) +
          `<div class="mt-3 grid gap-1 text-[12px] text-muted">${items.map((i) => `<div class="flex justify-between"><span>${i.price <= v.b ? '✓' : '✗'} ${i.name}</span><span>${rupiah(i.price)}</span></div>`).join('')}</div>`;
      } },
    langganan: { t: 'Kalkulator Langganan', d: 'Total biaya, biaya per hari, dan penghematan paket langganan MLBB.',
      f: [['p', 'Paket', '0', 'select', PASSES.map((x, i) => [String(i), x[0]])], ['q', 'Jumlah pembelian', 4]],
      run: (v) => {
        const x = PASSES[Number(v.p)] || PASSES[0], q = Math.max(1, Math.floor(v.q));
        return row('Total biaya', rupiah(x[1] * q), true) + row('Masa aktif total', x[2] * q + ' hari') + row('Biaya per hari', rupiah(Math.round(x[1] / x[2]))) + row('Hemat vs harga normal', rupiah((x[3] - x[1]) * q));
      } },
  };

  let cur = 'winrate';
  const val = (k) => { const el = $('#f-' + k); return el.tagName === 'SELECT' ? el.value : Math.max(0, parseFloat(el.value) || 0); };
  function calc() { const T = TOOLS[cur], v = {}; T.f.forEach(([k]) => (v[k] = val(k))); $('#tool-out').innerHTML = T.run(v); }
  function show(id) {
    cur = TOOLS[id] ? id : 'winrate'; const T = TOOLS[cur];
    $('#tool-tabs').innerHTML = Object.entries(TOOLS).map(([k, x]) => `<a href="#${k}" class="${k === cur ? 'chip-on' : 'bg-surface hover:bg-sub'} shrink-0 rounded-lg border border-line px-3 py-1.5 text-[13px] font-semibold">${x.t.replace('Kalkulator ', '')}</a>`).join('');
    $('#tool-title').textContent = T.t; $('#tool-desc').textContent = T.d;
    const cls = 'mt-1 h-11 w-full rounded-lg border-2 border-line bg-surface px-3 text-sm outline-none focus:border-kanca-coral';
    $('#tool-form').innerHTML = T.f.map(([k, l, d, type, opts]) => `<div><label for="f-${k}" class="font-pixel text-[10px] text-muted">${l.toUpperCase()}</label>` +
      (type === 'select' ? `<select id="f-${k}" class="${cls}">${opts.map(([o, n]) => `<option value="${o}" ${o === d ? 'selected' : ''}>${n}</option>`).join('')}</select>` : `<input id="f-${k}" type="number" min="0" step="any" value="${d}" class="${cls}" />`) + '</div>').join('');
    $$('#tool-form input, #tool-form select').forEach((el) => el.addEventListener('input', calc));
    calc();
  }
  window.addEventListener('hashchange', () => show(location.hash.slice(1)));
  show(location.hash.slice(1));
})();