// KancaGem - halaman Akun (demo, data di localStorage): daftar/masuk, riwayat pesanan, referral
(() => {
  // Tautan lama akun.html#referral: referral kini punya halaman sendiri
  const toReferral = () => { if (location.hash === '#referral') location.replace('referral.html'); };
  toReferral(); window.addEventListener('hashchange', toReferral);
  if (location.hash === '#referral') return;
  const read = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v === null ? d : v; } catch (e) { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const hash = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36).toUpperCase(); };
  const refOf = (email) => Reward.refCode(email);
  let mode = 'login';

  function view() {
    const u = read('kg-user', null);
    $('#auth').classList.toggle('hidden', !!u); $('#me').classList.toggle('hidden', !u);
    if (!u) return;
    $('#m-av').textContent = u.name[0].toUpperCase(); $('#m-name').textContent = u.name; $('#m-email').textContent = u.email;
    $('#m-coins').textContent = Reward.coins().toLocaleString('id-ID');
    const lv = Reward.level(); $('#m-level').textContent = `LEVEL ${lv.lv} ${lv.name}` + (lv.bonus ? ` · BONUS +${Math.round(lv.bonus * 100)}%` : '');
    $('#ref-copy').textContent = refOf(u.email);
    const list = Object.values(read('kg-orders', {})).sort((a, b) => b.createdAt - a.createdAt);
    const st = (o) => (o.status === 'pending' && Date.now() > o.expiresAt ? 'expired' : o.status);
    const cls = { pending: 'text-kanca-ember', processing: 'text-kanca-teal', success: 'text-kanca-green', expired: 'text-kanca-red' };
    $('#m-orders').innerHTML = list.length ? list.map((o) => `<li><a href="invoice.html?id=${encodeURIComponent(o.id)}" class="flex items-center justify-between gap-3 py-3 text-[13px] hover:text-kanca-teal"><span><b class="font-pixel text-[11px]">${esc(o.id)}</b><span class="block text-xs text-muted">${esc(o.item)} · ${esc(o.game)}</span></span><span class="text-right"><b class="font-mono">${rupiah(o.total)}</b><span class="block font-pixel text-[10px] ${cls[st(o)]}">${st(o).toUpperCase()}</span></span></a></li>`).join('')
      : '<li class="py-6 text-center text-sm text-muted">Belum ada pesanan. <a href="katalog.html" class="font-semibold text-kanca-teal underline">Top up sekarang</a></li>';
  }

  $$('[data-mode]').forEach((b) => b.addEventListener('click', () => {
    mode = b.dataset.mode;
    $$('[data-mode]').forEach((x) => x.classList.toggle('chip-on', x === b));
    $('#f-name').classList.toggle('hidden', mode === 'login'); $('#auth-btn').textContent = mode === 'login' ? 'MASUK' : 'DAFTAR';
    $('#auth-msg').classList.add('hidden');
  }));

  // Mode demo: email apa pun asal @gmail.com, password bebas (boleh kosong). Masuk dengan email baru otomatis membuat akun.
  $('#auth-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(e.target), email = (f.get('email') || '').trim().toLowerCase(), name = (f.get('name') || '').trim();
    const err = (t) => { const m = $('#auth-msg'); m.textContent = t; m.classList.remove('hidden'); };
    if (!/^[^\s@]+@gmail\.com$/.test(email)) return err('Gunakan email Gmail, contoh: namamu@gmail.com.');
    const users = read('kg-users', {});
    const fallback = email.split('@')[0].replace(/[._-]+/g, ' ').trim().slice(0, 24) || 'Gamer';
    if (!users[email]) users[email] = { name: name || fallback, email };
    else if (mode === 'register' && name) users[email].name = name;
    write('kg-users', users);
    write('kg-user', { name: users[email].name, email });
    location.reload();
  });

  $('#logout').addEventListener('click', () => { try { localStorage.removeItem('kg-user'); } catch (e) {} location.href = 'index.html'; });
  $('#ref-copy').addEventListener('click', async (e) => {
    const c = e.currentTarget.textContent;
    try { await navigator.clipboard.writeText(c); $('#ref-msg').textContent = 'Kode disalin.'; } catch (x) { $('#ref-msg').textContent = 'Kodemu: ' + c; }
  });
  $('#ref-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const u = read('kg-user', null), msg = $('#ref-msg');
    const r = Reward.claimReferral($('#ref-in').value, u && u.email);
    msg.textContent = r.ok ? `Berhasil! +${r.coins} KancaKoin masuk ke saldomu.` : r.reason;
    if (r.ok) view();
  });

  view();
})();