// KancaGem - halaman Referral: bisa dibuka tanpa login.
// Tanpa login: penjelasan + klaim kode teman. Sudah login: kodemu muncul dan bisa disalin.
(() => {
  $$('[data-ref-coins]').forEach((el) => { el.textContent = REFERRAL_COINS; });

  const balance = () => { $('#ref-balance').textContent = Reward.coins().toLocaleString('id-ID'); };
  balance();
  window.addEventListener('kg-reward', balance);

  /* ---------- Kodemu ---------- */
  const box = $('#own-code');
  if (USER && USER.email) {
    const code = Reward.refCode(USER.email);
    box.innerHTML = `
      <p class="text-[14px] text-muted">Halo <b class="text-ink" data-name></b>, ini kode referralmu. Bagikan ke teman supaya mereka dapat +${REFERRAL_COINS} KancaKoin.</p>
      <button id="ref-copy" type="button" class="mt-4 w-full border-[3px] border-dashed border-kanca-teal bg-kanca-teal/10 py-4 font-ps text-lg tracking-widest" aria-label="Salin kode referral">${code}</button>
      <p id="copy-msg" role="status" class="mt-2 min-h-[20px] text-[12px] text-muted">Ketuk kode untuk menyalin.</p>`;
    $('[data-name]', box).textContent = USER.name;
    $('#ref-copy').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(code); $('#copy-msg').textContent = 'Kode disalin.'; }
      catch (e) { $('#copy-msg').textContent = 'Kodemu: ' + code; }
    });
  } else {
    box.innerHTML = `
      <div class="flex items-start gap-4">
        <span class="h-block shrink-0"><span data-ico="user"></span></span>
        <div><p class="text-[16px] font-bold">Kodemu dibuat dari akunmu</p><p class="mt-1 text-[14px] text-muted">Masuk dulu (cukup email Gmail apa saja, password bebas) kalau mau punya kode untuk dibagikan. Kalau hanya ingin klaim kode teman, kolom di sebelah bisa langsung dipakai tanpa login.</p></div>
      </div>
      <a href="akun.html" class="btn-pixel mt-5 inline-flex items-center gap-2 rounded-md bg-kanca-lime px-4 py-2 font-pixel text-[11px] font-bold text-navy">MASUK / DAFTAR ▶</a>`;
    $$('[data-ico]', box).forEach((e) => { e.innerHTML = ICON[e.dataset.ico] || ''; });
  }

  /* ---------- Klaim kode teman (tanpa login) ---------- */
  $('#ref-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const msg = $('#ref-msg');
    const r = Reward.claimReferral($('#ref-in').value, USER && USER.email);
    msg.className = 'mt-3 min-h-[20px] text-[13px] ' + (r.ok ? 'font-bold text-kanca-green' : 'text-kanca-red');
    msg.textContent = r.ok ? `Berhasil! +${r.coins} KancaKoin masuk ke saldomu.` : r.reason;
    if (r.ok) $('#ref-in').value = '';
  });
  $$('[data-sample]').forEach((b) => b.addEventListener('click', () => { $('#ref-in').value = b.dataset.sample; $('#ref-in').focus(); }));
})();