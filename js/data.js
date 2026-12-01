const CATEGORIES = ['MOBA', 'Battle Royale & FPS', 'RPG & Anime', 'Casual & Strategi'];

const GAMES = [
  // --- MOBA ---
  { slug: 'mobile-legends', code: 'MLBB', name: 'Mobile Legends', dev: 'Moonton', price: 1900, cat: 'MOBA', top: true },
  { slug: 'arena-of-valor', code: 'AOV', name: 'Arena of Valor', dev: 'Garena', price: 9300, cat: 'MOBA' },
  { slug: 'league-of-legends', code: 'LOL', name: 'League of Legends PC', dev: 'Riot Games', price: 64500, cat: 'MOBA' },
  { slug: 'wild-rift', code: 'WR', name: 'Wild Rift', dev: 'Riot Games', price: 60500, cat: 'MOBA' },
  { slug: 'honor-of-kings', code: 'HOK', name: 'Honor of Kings', dev: 'Level Infinite', price: 11000, cat: 'MOBA' },
  { slug: 'pokemon-unite', code: 'UNITE', name: 'Pokémon UNITE', dev: 'TiMi Studio', price: 15000, cat: 'MOBA' },

  // --- Battle Royale & FPS ---
  { slug: 'free-fire', code: 'FF', name: 'Free Fire', dev: 'Garena', price: 1000, cat: 'Battle Royale & FPS', top: true },
  { slug: 'free-fire-max', code: 'FF-MAX', name: 'Free Fire Max', dev: 'Garena', price: 1200, cat: 'Battle Royale & FPS' },
  { slug: 'pubg-mobile', code: 'PUBGM', name: 'PUBG Mobile', dev: 'Level Infinite', price: 18500, cat: 'Battle Royale & FPS', top: true },
  { slug: 'blood-strike', code: 'BS', name: 'Blood Strike', dev: 'NetEase', price: 8300, cat: 'Battle Royale & FPS' },
  { slug: 'call-of-duty-mobile', code: 'CODM', name: 'Call of Duty Mobile', dev: 'Garena', price: 4900, cat: 'Battle Royale & FPS', top: true },
  { slug: 'valorant', code: 'VAL', name: 'Valorant', dev: 'Riot Games', price: 59500, cat: 'Battle Royale & FPS', top: true },

  // --- RPG & Anime ---
  { slug: 'genshin-impact', code: 'GI', name: 'Genshin Impact', dev: 'HoYoverse', price: 16000, cat: 'RPG & Anime', top: true },
  { slug: 'honkai-star-rail', code: 'HSR', name: 'Honkai: Star Rail', dev: 'HoYoverse', price: 16000, cat: 'RPG & Anime' },
  { slug: 'wuthering-waves', code: 'WW', name: 'Wuthering Waves', dev: 'Kuro Games', price: 16000, cat: 'RPG & Anime' },
  { slug: 'zenless-zone-zero', code: 'ZZZ', name: 'Zenless Zone Zero', dev: 'HoYoverse', price: 16000, cat: 'RPG & Anime' },
  { slug: 'honkai-impact-3rd', code: 'HI3', name: 'Honkai Impact 3rd', dev: 'HoYoverse', price: 16000, cat: 'RPG & Anime' },
  { slug: 'blue-archive', code: 'BA', name: 'Blue Archive', dev: 'Nexon', price: 16000, cat: 'RPG & Anime' },

  // --- Casual & Strategi ---
  { slug: 'roblox', code: 'RBX', name: 'Roblox', dev: 'Roblox Corp.', price: 16000, cat: 'Casual & Strategi', top: true },
  { slug: 'brawl-stars', code: 'BRAWL', name: 'Brawl Stars', dev: 'Supercell', price: 15000, cat: 'Casual & Strategi' },
  { slug: 'clash-of-clans', code: 'COC', name: 'Clash of Clans', dev: 'Supercell', price: 15000, cat: 'Casual & Strategi' },
  { slug: 'clash-royale', code: 'CR', name: 'Clash Royale', dev: 'Supercell', price: 15000, cat: 'Casual & Strategi' },
  { slug: 'stumble-guys', code: 'STUMBLE', name: 'Stumble Guys', dev: 'Kitka Games', price: 15000, cat: 'Casual & Strategi' },
  { slug: 'minecraft', code: 'MC', name: 'Minecraft', dev: 'Mojang', price: 39000, cat: 'Casual & Strategi' },
];

// Cari satu game berdasarkan slug-nya. Hasilnya undefined kalau tidak ada.
function findGame(slug) {
  return GAMES.find(function (game) {
    return game.slug === slug;
  });
}


// ---------- Merek & logo ----------
const BRAND = {
  name: 'KANCAGEM',
  tagline: 'TOP UP GAME',
  logo: 'assets/logo/logo-mark.png',      // maskot (kepala): header, footer, layar bayar
  logoFull: 'assets/logo/logo-full.png',  // logo lengkap dengan tulisan KANCAGEM
};

// Cover game ada di assets/games/<slug>.webp (480 px).
function coverOf(game) {
  return 'assets/games/' + game.slug + '.webp';
}

// Tag <img> cover game. Kalau file gambar tidak ada, <img> dihapus dan
// placeholder berkode (misalnya [MLBB]) yang terlihat.
function coverImg(game) {
  return '<img src="' + coverOf(game) + '" alt="' + game.name + '"'
    + ' loading="lazy" decoding="async" width="480" height="480"'
    + ' class="absolute inset-0 h-full w-full object-cover"'
    + ' style="image-rendering:auto" onerror="this.remove()" />';
}


// ---------- Beranda: slide hero & pembelian terakhir ----------
const HERO_SLIDES = [
  // image = foto di kanan banner | fit: 'contain' (utuh, untuk logo) atau 'cover' (memenuhi kotak, untuk foto)
  { tag: 'BONUS STAGE', title: 'KODE <span class="text-kanca-ember">KANCABONUS</span><br>HEMAT 8%', href: 'promo.html', code: 'PROMO_GFX', image: BRAND.logoFull, fit: 'contain' },
  { tag: 'TOP GAME', title: 'DIAMOND <span class="text-kanca-ember">MLBB</span><br>MULAI RP 1.900', href: 'topup.html?game=mobile-legends', code: 'MLBB_GFX', image: 'assets/games/mobile-legends.webp', fit: 'cover' },
  { tag: 'EVENT', title: 'TUKAR <span class="text-kanca-ember">KANCAKOIN</span><br>JADI POTONGAN', href: 'promo.html#kancakoin', code: 'COIN_GFX', image: BRAND.logo, fit: 'contain' },
];

const RECENT_ORDERS = [
  { item: '50 Diamonds', game: 'Free Fire Max', time: '35 menit lalu' },
  { item: '140 Diamonds', game: 'Free Fire', time: '1 jam lalu' },
  { item: '86 Diamonds', game: 'Mobile Legends', time: '1 jam lalu' },
  { item: '60 UC', game: 'PUBG Mobile', time: '3 jam lalu' },
  { item: '140 Diamonds', game: 'Free Fire', time: '3 jam lalu' },
];


// ---------- Form akun di halaman top up ----------
// zone   = game butuh Zone ID (kolom teks)
// server = game butuh pilihan server (dropdown)
// Game yang tidak tertulis di sini hanya butuh User ID.
const ALL_SERVERS = ['Asia', 'America', 'Europe', 'TW, HK, MO'];

const GAME_FORMS = {
  'mobile-legends': { full: 'Mobile Legends: Bang Bang', zone: 'Zone ID', zoneHint: '2024' },
  'genshin-impact': { server: ALL_SERVERS },
  'honkai-star-rail': { server: ALL_SERVERS },
  'zenless-zone-zero': { server: ALL_SERVERS },
  'honkai-impact-3rd': { server: ALL_SERVERS },
};


// ---------- Nominal top up ----------

// Membuat daftar nominal dari pasangan [jumlah, harga].
// Contoh: makeDiamondList([[5, 1000]]) -> [{ name: '5 Diamonds', price: 1000 }]
function makeDiamondList(pairs) {
  return pairs.map(function (pair) {
    return { name: pair[0] + ' Diamonds', price: pair[1] };
  });
}

// Nominal yang ditulis lengkap (ada tag & harga coret) untuk 3 game.
// Strukturnya: PRODUCTS[slug][nama tab] = daftar item
const PRODUCTS = {
  'mobile-legends': {
    'Diamonds': [
      { name: '5 Diamonds', price: 1900 },
      { name: '14 Diamonds', price: 4400, was: 4800 },
      { name: '86 Diamonds', price: 22500, was: 24500, tag: '-8% FLASH' },
      { name: '172 Diamonds', price: 45000, was: 49000, tag: 'HEMAT Rp 4K' },
      { name: '257 Diamonds', price: 67500, was: 72000, tag: '-5% BONUS' },
      { name: '344 Diamonds', price: 89900, was: 98000, tag: 'BEST VALUE' },
      { name: '706 Diamonds', price: 175000, was: 195000, tag: '-10% SPECIAL' },
      { name: '2195 Diamonds', price: 535000, was: 560000, tag: 'SULTAN PACK' },
      { name: '3688 Diamonds', price: 890000, was: 940000, tag: 'VIP VAULT' },
    ],
    'Weekly Pass': [
      { name: 'Weekly Diamond Pass', price: 28500, was: 32000, tag: 'TOP SELLER' },
      { name: 'Twilight Pass', price: 145000, was: 150000, tag: 'SEASON PASS' },
    ],
    'Special Event Bundles': [
      { name: 'Starlight Member', price: 148000, was: 155000, tag: 'EVENT' },
      { name: 'Starlight Member Plus', price: 295000, was: 310000, tag: 'EVENT' },
    ],
  },
  'free-fire': {
    'Diamonds': makeDiamondList([[5, 1000], [12, 2000], [50, 7000], [70, 10000], [140, 20000], [355, 50000], [720, 100000]]),
  },
  'free-fire-max': {
    'Diamonds': makeDiamondList([[5, 1200], [12, 2300], [50, 7500], [70, 10500], [140, 21000], [355, 52000], [720, 104000]]),
  },
};

// Game lain memakai tabel sederhana ini:
//   tab   = nama tab sekaligus nama aset (kalau 'unit' tidak diisi)
//   unit  = singkatan yang tampil di nama item (contoh: 'UC', 'VP')
//   packs = daftar pasangan [jumlah, harga]
const GAME_PACKS = {
  // MOBA
  'arena-of-valor': { tab: 'Vouchers', packs: [[18, 9300], [36, 18500], [90, 46000], [180, 92000], [450, 230000], [900, 460000], [1800, 920000]] },
  'league-of-legends': { tab: 'Riot Points', unit: 'RP', packs: [[575, 64500], [1380, 150000], [2800, 300000], [5000, 535000], [6500, 690000], [13500, 1400000]] },
  'wild-rift': { tab: 'Wild Cores', packs: [[425, 60500], [1000, 138000], [1850, 255000], [3275, 445000], [5000, 670000], [10000, 1335000]] },
  'honor-of-kings': { tab: 'Tokens', packs: [[80, 11000], [240, 32000], [400, 53000], [560, 74000], [1200, 158000], [2400, 315000], [4000, 520000]] },
  'pokemon-unite': { tab: 'Aeos Gems', packs: [[60, 15000], [185, 45000], [310, 75000], [630, 150000], [1260, 300000], [3150, 740000]] },
  // Battle Royale & FPS
  'pubg-mobile': { tab: 'Unknown Cash', unit: 'UC', packs: [[60, 18500], [325, 92500], [660, 185000], [1800, 455000], [3850, 915000], [8100, 1830000]] },
  'blood-strike': { tab: 'Gold', packs: [[100, 8300], [300, 24500], [500, 40500], [1000, 81000], [2000, 161000], [5000, 400000]] },
  'call-of-duty-mobile': { tab: 'COD Points', unit: 'CP', packs: [[31, 4900], [63, 9800], [128, 19500], [321, 48500], [645, 97000], [1373, 205000], [2750, 405000]] },
  'valorant': { tab: 'Valorant Points', unit: 'VP', packs: [[475, 59500], [1000, 119000], [2050, 239000], [3650, 418000], [5350, 598000], [11000, 1190000]] },
  // RPG & Anime
  'genshin-impact': { tab: 'Genesis Crystals', packs: [[60, 16000], [330, 79000], [1090, 249000], [2240, 499000], [3880, 799000], [8080, 1599000]] },
  'honkai-star-rail': { tab: 'Oneiric Shards', packs: [[60, 16000], [330, 79000], [1090, 249000], [2240, 499000], [3880, 799000], [8080, 1599000]] },
  'wuthering-waves': { tab: 'Lunite', packs: [[60, 16000], [300, 79000], [980, 249000], [1980, 499000], [3280, 799000], [6480, 1599000]] },
  'zenless-zone-zero': { tab: 'Monochrome', packs: [[60, 16000], [300, 79000], [980, 249000], [1980, 499000], [3280, 799000], [6480, 1599000]] },
  'honkai-impact-3rd': { tab: 'Crystals', packs: [[60, 16000], [300, 79000], [980, 249000], [1980, 499000], [3280, 799000], [6480, 1599000]] },
  'blue-archive': { tab: 'Pyroxene', packs: [[130, 16000], [310, 36000], [640, 75000], [1280, 149000], [2600, 299000], [5400, 599000]] },
  // Casual & Strategi
  'roblox': { tab: 'Robux', packs: [[80, 16000], [400, 79000], [800, 158000], [1700, 315000], [4500, 790000], [10000, 1750000]] },
  'brawl-stars': { tab: 'Gems', packs: [[30, 15000], [80, 38000], [170, 76000], [360, 152000], [950, 380000], [2000, 760000]] },
  'clash-of-clans': { tab: 'Gems', packs: [[80, 15000], [500, 75000], [1200, 150000], [2500, 300000], [6500, 750000], [14000, 1500000]] },
  'clash-royale': { tab: 'Gems', packs: [[80, 15000], [500, 75000], [1200, 150000], [2500, 300000], [6500, 750000], [14000, 1500000]] },
  'stumble-guys': { tab: 'Gems', packs: [[100, 15000], [300, 45000], [600, 90000], [1250, 180000], [2600, 360000], [6800, 900000]] },
  'minecraft': { tab: 'Minecoins', packs: [[320, 39000], [1020, 119000], [1720, 199000], [3500, 399000]] },
};

// Mengembalikan daftar nominal sebuah game dalam bentuk { 'Nama Tab': [item, item, ...] }.
function productsFor(game) {
  // 1. Game dengan data lengkap (Mobile Legends & Free Fire)
  if (PRODUCTS[game.slug]) {
    return PRODUCTS[game.slug];
  }

  // 2. Game lain: bangun dari tabel GAME_PACKS
  let info = GAME_PACKS[game.slug];
  if (info === undefined) {
    info = { tab: 'Diamonds', packs: [[1, game.price]] }; // cadangan bila game belum punya tabel
  }
  const unit = info.unit || info.tab;
  const lastIndex = info.packs.length - 1;

  // Posisi paket yang diberi tag "BEST VALUE"
  let bestIndex = Math.min(2, lastIndex - 1);
  if (lastIndex >= 5) {
    bestIndex = 3;
  }

  const items = info.packs.map(function (pack, index) {
    const item = { name: formatNumber(pack[0]) + ' ' + unit, price: pack[1] };
    if (index === lastIndex && lastIndex > 0) {
      item.tag = 'SULTAN PACK';
    } else if (index === bestIndex) {
      item.tag = 'BEST VALUE';
    }
    return item;
  });

  const result = {};
  result[info.tab] = items;
  return result;
}


// ---------- Metode pembayaran ----------
// fee: 0   -> semua metode bebas biaya admin
// wallet   -> true = minta nomor e-wallet dulu (demo: nomor bebas)
const PAYMENTS = [
  { id: 'qris', logo: 'assets/payments/qris.png', name: 'QRIS (Semua E-Wallet & M-Banking)', short: 'QRIS', desc: '', fee: 0, badge: 'TERCEPAT' },
  { id: 'gopay', logo: 'assets/payments/gopay.png', name: 'GoPay Wallet Direct', short: 'GOPAY', desc: '', fee: 0, wallet: true },
  { id: 'dana', logo: 'assets/payments/dana.png', name: 'DANA Dompet Digital', short: 'DANA', desc: '', fee: 0, wallet: true },
  { id: 'ovo', logo: 'assets/payments/ovo.png', name: 'OVO', short: 'OVO', desc: '', fee: 0, wallet: true },
  { id: 'shopeepay', logo: 'assets/payments/shopeepay.png', name: 'ShopeePay', short: 'SPAY', desc: '', fee: 0, wallet: true },
];

// Logo metode bayar. Taruh file gambarnya di assets/payments/ (nama file = kolom "logo" di PAYMENTS).
// Kalau file belum ada, otomatis tampil tulisan singkat (contoh: GOPAY).
function paymentLogoHtml(payment) {
  return '<img src="' + payment.logo + '" alt="' + payment.name + '" loading="lazy"'
    + ' data-fallback="' + payment.short + '"'
    + ' class="h-full w-full object-contain p-1" style="image-rendering:auto"'
    + ' onerror="this.replaceWith(this.dataset.fallback)" />';
}

// Nama acak untuk simulasi "cek nickname"
const NICKNAMES = ['KancaGamer_ID', 'PixelHunter', 'NovaStriker', 'ArcadeKing', 'LunaBlade', 'CyberRonin', 'MochiSquad', 'BitWarrior'];


// ---------- Aturan KancaKoin (satu-satunya tempat mengubah angka) ----------
const COIN_RATE = 500;       // 1 KancaKoin untuk setiap Rp 500 total bayar
const WELCOME_COINS = 450;   // bonus untuk pengunjung baru
const REFERRAL_COINS = 100;  // bonus klaim kode teman
const VOUCHER_DAYS = 30;     // masa berlaku voucher hasil tukar koin

// Level dihitung dari TOTAL koin yang pernah didapat (bukan saldo),
// jadi level tidak turun saat koin ditukar. "bonus" = tambahan koin dari pembelian.
const LEVELS = [
  { lv: 1, name: 'ROOKIE', min: 0, bonus: 0 },
  { lv: 2, name: 'PLAYER', min: 300, bonus: 0.15 },
  { lv: 3, name: 'LEGEND', min: 1000, bonus: 0.30 },
];

// Pilihan voucher yang bisa ditukar dengan koin
const VOUCHER_TIERS = [
  { cost: 100, amount: 2000, min: 20000, tier: 'TIER 1', note: 'Minimal transaksi Rp 20.000 untuk semua judul game top up di katalog.' },
  { cost: 250, amount: 5500, min: 50000, tier: 'REKOMENDASI', badge: 'POPULER', note: 'Minimal transaksi Rp 50.000 untuk semua kategori top-up.' },
  { cost: 500, amount: 12000, min: 100000, tier: 'HEMAT MAKSIMAL', badge: 'BEST VALUE', note: 'Minimal transaksi Rp 100.000, potongan terbesar per koin.' },
];


// ---------- Promo ----------
const PROMO = { code: 'KANCABONUS', percent: 8, label: 'Bonus Stage' };

// Waktu "sekian hari dari sekarang" (milidetik). Dipakai supaya promo demo
// selalu terlihat aktif.
function daysFromNow(days) {
  const oneDay = 24 * 60 * 60 * 1000;
  return Date.now() + days * oneDay;
}

// kind: 'diskon' (potong harga) | 'cashback' / 'event' (tambah koin)
// games: daftar slug yang boleh memakai kode. null = semua game.
// percent + max = potongan persen dengan batas maksimal | bonusCoin = tambahan koin
const PROMOS = [
  { code: 'KANCABONUS', game: 'mobile-legends', games: null, kind: 'diskon', percent: 8, tag: '-8% FLASH', until: daysFromNow(1), title: 'Diskon Weekly Diamond Pass MLBB', desc: 'Potongan harga langsung untuk langganan mingguan Mobile Legends tanpa batas kuota harian. Kode berlaku untuk semua game.' },
  { code: 'WUWAPOWER', game: 'wuthering-waves', games: ['wuthering-waves'], kind: 'event', bonusCoin: 50, until: daysFromNow(5), title: 'Bonus Koin Event Banner Wuthering Waves', desc: 'Ekstra +50 KancaKoin untuk pembelian Lunite Subscription atau Astrite Pack pilihan.' },
  { code: 'STARRAIL88', game: 'honkai-star-rail', games: ['honkai-star-rail'], kind: 'cashback', bonusCoin: 40, until: daysFromNow(8), title: 'Cashback QRIS Honkai: Star Rail', desc: 'Cashback otomatis masuk ke dompet koin untuk setiap pembayaran via QRIS Instan.' },
  { code: 'VALORANTVP', game: 'valorant', games: ['valorant'], kind: 'diskon', percent: 10, max: 35000, tag: '-10% SPECIAL', until: daysFromNow(3), title: 'Flash Sale Valorant Points Bundle', desc: 'Hemat hingga Rp 35.000 untuk bundle skin senjata edisi khusus.' },
  { code: 'GENSHINCOIN', game: 'genshin-impact', games: ['genshin-impact'], kind: 'event', bonusCoin: 60, until: daysFromNow(12), title: 'Blessing of the Welkin Moon Promo', desc: 'Top up instan dengan garansi harga termurah dan poin loyalty reward ganda.' },
  { code: 'FFBOOYAH', game: 'free-fire', games: ['free-fire', 'free-fire-max'], kind: 'cashback', bonusCoin: 30, until: daysFromNow(2), title: 'Free Fire Max Elite Pass Cashback', desc: 'Cashback koin untuk upgrade pass akhir pekan secara otomatis.' },
];

// Hitung efek sebuah kode promo untuk game & harga tertentu.
// Hasilnya selalu objek:
//   { ok: false, reason: 'alasan penolakan' }
//   { ok: true, promo, discount, bonusCoin }
function calcPromo(code, slug, price) {
  const promo = PROMOS.find(function (item) {
    return item.code === code;
  });

  if (promo === undefined) {
    return { ok: false, reason: 'Kode tidak berlaku.' };
  }
  if (promo.until < Date.now()) {
    return { ok: false, reason: 'Promo sudah berakhir.' };
  }

  // Kode khusus game tertentu?
  if (promo.games !== null && !promo.games.includes(slug)) {
    const gameNames = promo.games.map(function (gameSlug) {
      const game = findGame(gameSlug);
      if (game) {
        return game.name;
      }
      return gameSlug;
    });
    return { ok: false, reason: 'Kode hanya berlaku untuk ' + gameNames.join(' / ') + '.' };
  }

  // Potongan harga (hanya untuk promo yang punya "percent")
  let discount = 0;
  if (promo.percent) {
    discount = Math.round((price * promo.percent) / 100);
    if (promo.max && discount > promo.max) {
      discount = promo.max;
    }
  }

  let bonusCoin = 0;
  if (promo.bonusCoin) {
    bonusCoin = promo.bonusCoin;
  }

  return { ok: true, promo: promo, discount: discount, bonusCoin: bonusCoin };
}
