// KancaGem - halaman Akun (demo, data di localStorage): daftar/masuk, riwayat pesanan, referral
(() => {
  const read = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v === null ? d : v; } catch (e) { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const hash = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36).toUpperCase(); };
  const refOf = (email) => 'KG' + hash(email).slice(0, 5).padStart(5, 'X');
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

  $('#auth-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(e.target), name = (f.get('name') || '').trim(), email = (f.get('email') || '').trim().toLowerCase(), pass = f.get('pass') || '';
    const err = (t) => { const m = $('#auth-msg'); m.textContent = t; m.classList.remove('hidden'); };
    if (!/^\S+@\S+\.\S+$/.test(email)) return err('Format email belum benar.');
    if (pass.length < 6) return err('Password minimal 6 karakter.');
    const users = read('kg-users', {});
    if (mode === 'register') {
      if (!name) return err('Nama wajib diisi.');
      if (users[email]) return err('Email sudah terdaftar. Silakan masuk.');
      users[email] = { name, email, pw: hash(pass) }; write('kg-users', users);
    } else if (!users[email] || users[email].pw !== hash(pass)) return err('Email atau password salah.');
    write('kg-user', { name: users[email].name, email }); location.reload();
  });

  $('#logout').addEventListener('click', () => { try { localStorage.removeItem('kg-user'); } catch (e) {} location.href = 'index.html'; });
  $('#ref-copy').addEventListener('click', async (e) => {
    const c = e.currentTarget.textContent;
    try { await navigator.clipboard.writeText(c); $('#ref-msg').textContent = 'Kode disalin.'; } catch (x) { $('#ref-msg').textContent = 'Kodemu: ' + c; }
  });
  $('#ref-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const u = read('kg-user', null), code = $('#ref-in').value.trim().toUpperCase(), msg = $('#ref-msg');
    if (!code) return (msg.textContent = 'Masukkan kode teman dulu.');
    if (code === refOf(u.email)) return (msg.textContent = 'Tidak bisa memakai kodemu sendiri.');
    if (!/^KG[A-Z0-9]{5}$/.test(code)) return (msg.textContent = 'Format kode tidak valid.');
    if (read('kg-ref-used', false)) return (msg.textContent = 'Kode referral hanya bisa diklaim sekali.');
    write('kg-ref-used', true); Reward.add(REFERRAL_COINS, 'referral', 'Klaim kode teman'); msg.textContent = `Berhasil! +${REFERRAL_COINS} KancaKoin masuk ke saldomu.`; view();
  });

  view();
})();