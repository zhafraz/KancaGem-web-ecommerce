// ============================================================
// referral.js - halaman Referral (referral.html)
// Bisa dibuka tanpa login:
//   - Belum login : penjelasan + klaim kode teman
//   - Sudah login : kodemu muncul dan bisa disalin
// (USER ada di main.js: akun yang sedang masuk, atau null)
// ============================================================

// Tampilkan saldo koin di halaman
function renderReferralBalance() {
  select('#ref-balance').textContent = formatNumber(getCoins());
}

// Bagian "Kodemu": berbeda untuk pengguna yang sudah / belum login
function renderOwnCode() {
  const box = select('#own-code');

  // Belum login
  if (!USER || !USER.email) {
    box.innerHTML = `
      <div class="flex items-start gap-4">
        <span class="h-block shrink-0"><span data-ico="user"></span></span>
        <div>
          <p class="text-[16px] font-bold">Kodemu dibuat dari akunmu</p>
          <p class="mt-1 text-[14px] text-muted">Masuk dulu (cukup email Gmail apa saja, password bebas) kalau mau punya kode untuk dibagikan. Kalau hanya ingin klaim kode teman, kolom di sebelah bisa langsung dipakai tanpa login.</p>
        </div>
      </div>
      <a href="akun.html" class="btn-pixel mt-5 inline-flex items-center gap-2 rounded-md bg-kanca-lime px-4 py-2 font-pixel text-[11px] font-bold text-navy">MASUK / DAFTAR ▶</a>`;
    fillIcons(box);
    return;
  }

  // Sudah login
  const code = makeReferralCode(USER.email);
  box.innerHTML = `
    <p class="text-[14px] text-muted">Halo <b class="text-ink" data-name></b>, ini kode referralmu. Bagikan ke teman supaya mereka dapat +${REFERRAL_COINS} KancaKoin.</p>
    <button id="ref-copy" type="button" class="mt-4 w-full border-[3px] border-dashed border-kanca-teal bg-kanca-teal/10 py-4 font-ps text-lg tracking-widest" aria-label="Salin kode referral">${code}</button>
    <p id="copy-msg" role="status" class="mt-2 min-h-[20px] text-[12px] text-muted">Ketuk kode untuk menyalin.</p>`;

  // Nama diisi lewat textContent (bukan innerHTML) agar aman dari karakter khusus
  select('[data-name]', box).textContent = USER.name;

  select('#ref-copy').addEventListener('click', async function () {
    const copied = await copyText(code);
    if (copied) {
      select('#copy-msg').textContent = 'Kode disalin.';
    } else {
      select('#copy-msg').textContent = 'Kodemu: ' + code;
    }
  });
}

// Formulir klaim kode teman
function setupClaimForm() {
  select('#ref-form').addEventListener('submit', function (event) {
    event.preventDefault();

    let email = '';
    if (USER) {
      email = USER.email;
    }
    const result = claimReferralCode(select('#ref-in').value, email);
    const message = select('#ref-msg');

    if (result.ok) {
      message.className = 'mt-3 min-h-[20px] text-[13px] font-bold text-kanca-green';
      message.textContent = 'Berhasil! +' + result.coins + ' KancaKoin masuk ke saldomu.';
      select('#ref-in').value = '';
    } else {
      message.className = 'mt-3 min-h-[20px] text-[13px] text-kanca-red';
      message.textContent = result.reason;
    }
  });

  // Tombol contoh kode: klik untuk mengisi kolom
  selectAll('[data-sample]').forEach(function (button) {
    button.addEventListener('click', function () {
      select('#ref-in').value = button.dataset.sample;
      select('#ref-in').focus();
    });
  });
}


// ---------- Mulai ----------
function startReferralPage() {
  // Angka bonus di teks penjelasan
  selectAll('[data-ref-coins]').forEach(function (element) {
    element.textContent = REFERRAL_COINS;
  });

  renderReferralBalance();
  window.addEventListener('kg-reward', renderReferralBalance);

  renderOwnCode();
  setupClaimForm();
}

startReferralPage();
