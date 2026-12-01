// ============================================================
// alat.js - Alat Pemain (alat.html): 5 kalkulator
//   winrate, K/D & booyah, spin & event, nominal, langganan
//
// Cara menambah kalkulator baru: tambahkan satu objek di TOOLS.
// Setiap kalkulator punya:
//   title, description -> teks di halaman
//   fields             -> kolom isian (key = nama, value = isi awal)
//   calculate(values)  -> fungsi yang mengembalikan HTML hasil
// URL alat.html#kd langsung membuka kalkulator "kd".
// ============================================================

// Paket langganan Mobile Legends untuk kalkulator langganan
const SUBSCRIPTION_PASSES = [
  { name: 'Weekly Diamond Pass', price: 28500, days: 7, normalPrice: 32000 },
  { name: 'Twilight Pass', price: 145000, days: 30, normalPrice: 150000 },
  { name: 'Starlight Member', price: 148000, days: 30, normalPrice: 155000 },
  { name: 'Starlight Member Plus', price: 295000, days: 30, normalPrice: 310000 },
];

let currentToolId = 'winrate';   // kalkulator yang sedang dibuka


// ---------- Fungsi pembantu ----------

// Format angka desimal gaya Indonesia, maksimal 2 angka di belakang koma
function formatDecimal(number, maxDecimals) {
  if (maxDecimals === undefined) {
    maxDecimals = 2;
  }
  return Number(number).toLocaleString('id-ID', { maximumFractionDigits: maxDecimals });
}

// Satu baris hasil. highlight = true -> ditebalkan & dibesarkan
function buildResultRow(label, value, highlight) {
  let valueClass = '';
  if (highlight) {
    valueClass = 'text-kanca-teal text-lg';
  }
  return '<div class="flex items-center justify-between gap-3 border-b border-line/60 py-2 last:border-0">'
    + '<span class="text-muted">' + label + '</span>'
    + '<b class="' + valueClass + '">' + value + '</b></div>';
}


// ---------- Rumus tiap kalkulator ----------

function calculateWinrate(values) {
  const totalMatch = values.match;
  const currentRate = values.rate;
  const targetRate = values.target;

  if (totalMatch <= 0 || currentRate > 100 || targetRate > 100) {
    return 'Isi total match &gt; 0 dan winrate 0–100%.';
  }
  if (targetRate >= 100) {
    return buildResultRow('Hasil', 'Mustahil (target 100% tidak bisa dicapai kalau pernah kalah)');
  }

  const currentWins = (totalMatch * currentRate) / 100;

  // Berapa kali menang berturut-turut supaya winrate mencapai target?
  let winsNeeded = 0;
  if (targetRate > currentRate) {
    winsNeeded = Math.ceil((targetRate * totalMatch - 100 * currentWins) / (100 - targetRate));
  }

  let winsNeededText = 'Sudah tercapai';
  if (winsNeeded > 0) {
    winsNeededText = winsNeeded + ' win';
  }
  const finalRate = ((currentWins + winsNeeded) / (totalMatch + winsNeeded)) * 100;

  return buildResultRow('Win saat ini', formatDecimal(currentWins, 0))
    + buildResultRow('Win beruntun dibutuhkan', winsNeededText, true)
    + buildResultRow('Winrate akhir', formatDecimal(finalRate) + '%');
}

function calculateKillDeath(values) {
  const kills = values.kills;
  const deaths = values.deaths;
  const totalMatch = values.match;
  const wins = values.wins;
  const targetKd = values.target;

  if (totalMatch <= 0) {
    return 'Isi total match &gt; 0.';
  }

  // Kalau belum pernah mati, K/D dianggap sama dengan jumlah kill
  let killDeathRatio = kills;
  if (deaths > 0) {
    killDeathRatio = kills / deaths;
  }
  const extraKillsNeeded = Math.max(0, Math.ceil(targetKd * deaths - kills));

  let extraKillsText = 'Sudah tercapai';
  if (extraKillsNeeded > 0) {
    extraKillsText = extraKillsNeeded + ' kill (tanpa tambahan death)';
  }

  return buildResultRow('K/D', formatDecimal(killDeathRatio), true)
    + buildResultRow('Rata-rata kill / match', formatDecimal(kills / totalMatch))
    + buildResultRow('Booyah rate', formatDecimal((wins / totalMatch) * 100) + '%')
    + buildResultRow('Kill tambahan ke target K/D', extraKillsText);
}

function calculateSpin(values) {
  const dropRate = values.rate;
  const spinCount = values.spins;
  const spinPrice = values.price;

  if (dropRate <= 0 || dropRate >= 100) {
    return 'Rate drop harus di antara 0 dan 100%.';
  }

  const missChance = 1 - dropRate / 100; // peluang GAGAL pada satu spin

  // Berapa spin supaya peluang dapat minimal 1 item mencapai "chance"?
  function spinsForChance(chance) {
    return Math.ceil(Math.log(1 - chance) / Math.log(missChance));
  }

  const chanceInYourSpins = (1 - Math.pow(missChance, spinCount)) * 100;

  let html = buildResultRow('Peluang dapat ≥1 dalam ' + formatDecimal(spinCount, 0) + ' spin', formatDecimal(chanceInYourSpins) + '%', true)
    + buildResultRow('Biaya spin kamu', rupiah(spinCount * spinPrice));

  [0.5, 0.9, 0.99].forEach(function (chance) {
    const spins = spinsForChance(chance);
    html += buildResultRow('Spin untuk peluang ' + chance * 100 + '%', spins + ' spin · ' + rupiah(spins * spinPrice));
  });
  return html;
}

// Jumlah unit dari nama item, contoh: "1.090 Genesis Crystals" -> 1090
function getUnitAmount(item) {
  const firstWord = item.name.split(' ')[0];
  return Number(firstWord.replace(/\./g, ''));
}

function calculateNominal(values) {
  const game = findGame(values.game);

  // Kumpulkan semua nominal bertulisan angka (abaikan paket seperti "Weekly Pass")
  const items = [];
  Object.values(productsFor(game)).forEach(function (tabItems) {
    tabItems.forEach(function (item) {
      if (/^\d/.test(item.name)) {
        items.push({ name: item.name, price: item.price, unitAmount: getUnitAmount(item) });
      }
    });
  });
  if (items.length === 0) {
    return 'Game ini belum punya paket bernominal.';
  }

  // Paket dengan harga per unit paling murah
  let cheapestPerUnit = items[0];
  items.forEach(function (item) {
    if (item.price / item.unitAmount < cheapestPerUnit.price / cheapestPerUnit.unitAmount) {
      cheapestPerUnit = item;
    }
  });

  // Paket termahal yang masih muat di budget
  let biggestAffordable = null;
  items.forEach(function (item) {
    if (item.price <= values.budget) {
      if (biggestAffordable === null || item.price > biggestAffordable.price) {
        biggestAffordable = item;
      }
    }
  });

  let html = '';
  if (biggestAffordable !== null) {
    html += buildResultRow('Paket terbesar yang muat', biggestAffordable.name + ' · ' + rupiah(biggestAffordable.price), true)
      + buildResultRow('Sisa budget', rupiah(values.budget - biggestAffordable.price));
  } else {
    html += buildResultRow('Hasil', 'Budget belum cukup untuk paket termurah');
  }
  html += buildResultRow('Paling hemat per unit', cheapestPerUnit.name + ' (' + rupiah(Math.round(cheapestPerUnit.price / cheapestPerUnit.unitAmount)) + '/unit)');

  // Daftar semua paket dengan tanda ✓ (muat) atau ✗ (tidak muat)
  html += '<div class="mt-3 grid gap-1 text-[12px] text-muted">';
  items.forEach(function (item) {
    let mark = '✗';
    if (item.price <= values.budget) {
      mark = '✓';
    }
    html += '<div class="flex justify-between"><span>' + mark + ' ' + item.name + '</span><span>' + rupiah(item.price) + '</span></div>';
  });
  html += '</div>';
  return html;
}

function calculateSubscription(values) {
  const pass = SUBSCRIPTION_PASSES[Number(values.pass)] || SUBSCRIPTION_PASSES[0];
  const quantity = Math.max(1, Math.floor(values.quantity));

  return buildResultRow('Total biaya', rupiah(pass.price * quantity), true)
    + buildResultRow('Masa aktif total', pass.days * quantity + ' hari')
    + buildResultRow('Biaya per hari', rupiah(Math.round(pass.price / pass.days)))
    + buildResultRow('Hemat vs harga normal', rupiah((pass.normalPrice - pass.price) * quantity));
}


// ---------- Daftar kalkulator ----------
const TOOLS = {
  winrate: {
    title: 'Kalkulator Winrate',
    description: 'Berapa win beruntun yang dibutuhkan untuk mencapai target winrate.',
    fields: [
      { key: 'match', label: 'Total match', value: 200 },
      { key: 'rate', label: 'Winrate sekarang (%)', value: 50 },
      { key: 'target', label: 'Target winrate (%)', value: 60 },
    ],
    calculate: calculateWinrate,
  },
  kd: {
    title: 'Kalkulator K/D & Booyah',
    description: 'Hitung rasio K/D, rata-rata kill, dan persentase booyah/menang.',
    fields: [
      { key: 'kills', label: 'Total kill', value: 1200 },
      { key: 'deaths', label: 'Total death', value: 400 },
      { key: 'match', label: 'Total match', value: 500 },
      { key: 'wins', label: 'Total booyah/menang', value: 60 },
      { key: 'target', label: 'Target K/D', value: 3.5 },
    ],
    calculate: calculateKillDeath,
  },
  spin: {
    title: 'Kalkulator Spin & Event',
    description: 'Peluang mendapat item langka dan estimasi biaya dari rate drop.',
    fields: [
      { key: 'rate', label: 'Rate drop per spin (%)', value: 0.6 },
      { key: 'spins', label: 'Jumlah spin', value: 90 },
      { key: 'price', label: 'Harga per spin (Rp)', value: 1600 },
    ],
    calculate: calculateSpin,
  },
  nominal: {
    title: 'Kalkulator Nominal',
    description: 'Cari paket terbesar yang muat di budget dan paket paling hemat per unit.',
    fields: [
      {
        key: 'game', label: 'Game', value: 'mobile-legends', type: 'select',
        options: GAMES.map(function (game) {
          return { value: game.slug, label: game.name };
        }),
      },
      { key: 'budget', label: 'Budget (Rp)', value: 50000 },
    ],
    calculate: calculateNominal,
  },
  langganan: {
    title: 'Kalkulator Langganan',
    description: 'Total biaya, biaya per hari, dan penghematan paket langganan MLBB.',
    fields: [
      {
        key: 'pass', label: 'Paket', value: '0', type: 'select',
        options: SUBSCRIPTION_PASSES.map(function (pass, index) {
          return { value: String(index), label: pass.name };
        }),
      },
      { key: 'quantity', label: 'Jumlah pembelian', value: 4 },
    ],
    calculate: calculateSubscription,
  },
};


// ---------- Menampilkan kalkulator ----------

// Membaca isi satu kolom: angka (minimal 0) atau teks pilihan
function readFieldValue(key) {
  const element = select('#f-' + key);
  if (element.tagName === 'SELECT') {
    return element.value;
  }
  return Math.max(0, parseFloat(element.value) || 0);
}

// Membaca semua kolom, menghitung, dan menampilkan hasil
function runCalculation() {
  const tool = TOOLS[currentToolId];
  const values = {};
  tool.fields.forEach(function (field) {
    values[field.key] = readFieldValue(field.key);
  });
  select('#tool-out').innerHTML = tool.calculate(values);
}

function buildFieldHtml(field) {
  const inputClass = 'mt-1 h-11 w-full rounded-lg border-2 border-line bg-surface px-3 text-sm outline-none focus:border-kanca-coral';
  let inputHtml = '';

  if (field.type === 'select') {
    let options = '';
    field.options.forEach(function (option) {
      let selected = '';
      if (option.value === field.value) {
        selected = 'selected';
      }
      options += '<option value="' + option.value + '" ' + selected + '>' + option.label + '</option>';
    });
    inputHtml = '<select id="f-' + field.key + '" class="' + inputClass + '">' + options + '</select>';
  } else {
    inputHtml = '<input id="f-' + field.key + '" type="number" min="0" step="any" value="' + field.value + '" class="' + inputClass + '" />';
  }

  return '<div><label for="f-' + field.key + '" class="font-pixel text-[10px] text-muted">' + field.label.toUpperCase() + '</label>' + inputHtml + '</div>';
}

// Membuka kalkulator dengan id tertentu (id tidak dikenal -> winrate)
function showTool(toolId) {
  if (TOOLS[toolId]) {
    currentToolId = toolId;
  } else {
    currentToolId = 'winrate';
  }
  const tool = TOOLS[currentToolId];

  // Tab di atas
  let tabsHtml = '';
  Object.keys(TOOLS).forEach(function (id) {
    let stateClass = 'bg-surface hover:bg-sub';
    if (id === currentToolId) {
      stateClass = 'chip-on';
    }
    tabsHtml += '<a href="#' + id + '" class="' + stateClass + ' shrink-0 rounded-lg border border-line px-3 py-1.5 text-[13px] font-semibold">'
      + TOOLS[id].title.replace('Kalkulator ', '') + '</a>';
  });
  select('#tool-tabs').innerHTML = tabsHtml;

  select('#tool-title').textContent = tool.title;
  select('#tool-desc').textContent = tool.description;

  // Kolom isian
  let formHtml = '';
  tool.fields.forEach(function (field) {
    formHtml += buildFieldHtml(field);
  });
  select('#tool-form').innerHTML = formHtml;

  // Hitung ulang setiap kali ada isian yang berubah
  selectAll('#tool-form input, #tool-form select').forEach(function (element) {
    element.addEventListener('input', runCalculation);
  });
  runCalculation();
}


// ---------- Mulai ----------
window.addEventListener('hashchange', function () {
  showTool(location.hash.slice(1));
});
showTool(location.hash.slice(1));
