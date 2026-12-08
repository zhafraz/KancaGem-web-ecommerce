let authMode = 'login';

// --- Riwayat & Profil ---
function getOrderStatus(order) {
  if (order.status === 'pending' && Date.now() > order.expiresAt) {
    return 'expired';
  }
  return order.status;
}

function renderOrderHistory() {
  const statusColors = {
    pending: 'text-kanca-ember',
    processing: 'text-kanca-teal',
    success: 'text-kanca-green',
    expired: 'text-kanca-red',
  };

  const orders = Object.values(readStorage('kg-orders', {})).sort(function (a, b) {
    return b.createdAt - a.createdAt;
  });

  if (orders.length === 0) {
    select('#m-orders').innerHTML = '<li class="py-6 text-center text-sm text-muted">Belum ada pesanan. <a href="katalog.html" class="font-semibold text-kanca-teal underline">Top up sekarang</a></li>';
    return;
  }

  let html = '';
  orders.forEach(function (order) {
    const status = getOrderStatus(order);
    html += `
      <li>
        <a href="invoice.html?id=${encodeURIComponent(order.id)}" class="flex items-center justify-between gap-3 py-3 text-[13px] hover:text-kanca-teal">
          <span>
            <b class="font-pixel text-[11px]">${escapeHtml(order.id)}</b>
            <span class="block text-xs text-muted">${escapeHtml(order.item)} · ${escapeHtml(order.game)}</span>
          </span>
          <span class="text-right">
            <b class="font-mono">${rupiah(order.total)}</b>
            <span class="block font-pixel text-[10px] ${statusColors[status]}">${status.toUpperCase()}</span>
          </span>
        </a>
      </li>`;
  });
  select('#m-orders').innerHTML = html;
}

function renderAccountView() {
  const user = readStorage('kg-user', null);

  select('#auth').classList.toggle('hidden', user !== null);
  select('#me').classList.toggle('hidden', user === null);
  if (user === null) {
    return;
  }

  const displayName = user.name || 'Gamer';
  select('#m-av').textContent = displayName[0].toUpperCase();
  select('#m-name').textContent = displayName;
  select('#m-email').textContent = user.email;
  select('#m-coins').textContent = formatNumber(getCoins());

  const level = getLevel();
  let levelText = 'LEVEL ' + level.lv + ' ' + level.name;
  if (level.bonus) {
    levelText += ' · BONUS +' + Math.round(level.bonus * 100) + '%';
  }
  select('#m-level').textContent = levelText;

  select('#ref-copy').textContent = makeReferralCode(user.email);
  renderOrderHistory();
}


// --- Tab & Form Auth ---
function setupAuthTabs() {
  selectAll('[data-mode]').forEach(function (button) {
    button.addEventListener('click', function () {
      authMode = button.dataset.mode;

      selectAll('[data-mode]').forEach(function (other) {
        other.classList.toggle('chip-on', other === button);
      });
      select('#f-name').classList.toggle('hidden', authMode === 'login');
      if (authMode === 'login') {
        select('#auth-btn').textContent = 'MASUK';
      } else {
        select('#auth-btn').textContent = 'DAFTAR';
      }
      select('#auth-msg').classList.add('hidden');
    });
  });
}

function setupAuthForm() {
  select('#auth-form').addEventListener('submit', function (event) {
    event.preventDefault();

    const formData = new FormData(event.target);
    const email = (formData.get('email') || '').trim().toLowerCase();
    const name = (formData.get('name') || '').trim();

    function showError(text) {
      const message = select('#auth-msg');
      message.textContent = text;
      message.classList.remove('hidden');
    }

    if (!/^[^\s@]+@gmail\.com$/.test(email)) {
      showError('Gunakan email Gmail, contoh: namamu@gmail.com.');
      return;
    }

    const users = readStorage('kg-users', {});
    if (!users[email]) {
      let fallbackName = email.split('@')[0].replace(/[._-]+/g, ' ').trim().slice(0, 24);
      if (fallbackName === '') {
        fallbackName = 'Gamer';
      }
      users[email] = { name: name || fallbackName, email: email };
    } else if (authMode === 'register' && name) {
      users[email].name = name;
    }

    writeStorage('kg-users', users);
    writeStorage('kg-user', { name: users[email].name, email: email });
    location.reload();
  });
}

// --- Aksi Profil ---
function setupProfileButtons() {
  select('#logout').addEventListener('click', function () {
    try {
      localStorage.removeItem('kg-user');
    } catch (error) {
      // Storage tidak tersedia
    }
    location.href = 'index.html';
  });

  select('#ref-copy').addEventListener('click', async function (event) {
    const code = event.currentTarget.textContent;
    const copied = await copyText(code);
    if (copied) {
      select('#ref-msg').textContent = 'Kode disalin.';
    } else {
      select('#ref-msg').textContent = 'Kodemu: ' + code;
    }
  });

  select('#ref-form').addEventListener('submit', function (event) {
    event.preventDefault();
    const user = readStorage('kg-user', null);
    let email = '';
    if (user !== null) {
      email = user.email;
    }

    const result = claimReferralCode(select('#ref-in').value, email);
    if (result.ok) {
      select('#ref-msg').textContent = 'Berhasil! +' + result.coins + ' KancaKoin masuk ke saldomu.';
      renderAccountView();
    } else {
      select('#ref-msg').textContent = result.reason;
    }
  });
}

// --- Init ---
function startAccountPage() {
  if (location.hash === '#referral') {
    location.replace('referral.html');
    return;
  }
  window.addEventListener('hashchange', function () {
    if (location.hash === '#referral') {
      location.replace('referral.html');
    }
  });

  setupAuthTabs();
  setupAuthForm();
  setupProfileButtons();
  renderAccountView();
}

startAccountPage();
