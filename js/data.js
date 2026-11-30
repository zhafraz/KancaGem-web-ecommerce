// Data statis KancaGem (harga dalam rupiah, nominal terendah per game)
const CATEGORIES = ['MOBA', 'Battle Royale & FPS', 'RPG & Anime', 'Casual & Strategi'];

const GAMES = [
  // MOBA
  { slug: 'mobile-legends', code: 'MLBB', name: 'Mobile Legends', dev: 'Moonton', price: 1900, cat: 'MOBA', top: true },
  { slug: 'arena-of-valor', code: 'AOV', name: 'Arena of Valor', dev: 'Garena', price: 9300, cat: 'MOBA' },
  { slug: 'league-of-legends', code: 'LOL', name: 'League of Legends PC', dev: 'Riot Games', price: 64500, cat: 'MOBA' },
  { slug: 'wild-rift', code: 'WR', name: 'Wild Rift', dev: 'Riot Games', price: 60500, cat: 'MOBA' },
  { slug: 'honor-of-kings', code: 'HOK', name: 'Honor of Kings', dev: 'Level Infinite', price: 11000, cat: 'MOBA' },
  { slug: 'pokemon-unite', code: 'UNITE', name: 'Pokémon UNITE', dev: 'TiMi Studio', price: 15000, cat: 'MOBA' },
  // Battle Royale & FPS
  { slug: 'free-fire', code: 'FF', name: 'Free Fire', dev: 'Garena', price: 1000, cat: 'Battle Royale & FPS', top: true },
  { slug: 'free-fire-max', code: 'FF-MAX', name: 'Free Fire Max', dev: 'Garena', price: 1200, cat: 'Battle Royale & FPS' },
  { slug: 'pubg-mobile', code: 'PUBGM', name: 'PUBG Mobile', dev: 'Level Infinite', price: 18500, cat: 'Battle Royale & FPS', top: true },
  { slug: 'blood-strike', code: 'BS', name: 'Blood Strike', dev: 'NetEase', price: 8300, cat: 'Battle Royale & FPS' },
  { slug: 'call-of-duty-mobile', code: 'CODM', name: 'Call of Duty Mobile', dev: 'Garena', price: 4900, cat: 'Battle Royale & FPS', top: true },
  { slug: 'valorant', code: 'VAL', name: 'Valorant', dev: 'Riot Games', price: 59500, cat: 'Battle Royale & FPS', top: true },
  // RPG & Anime
  { slug: 'genshin-impact', code: 'GI', name: 'Genshin Impact', dev: 'HoYoverse', price: 16000, cat: 'RPG & Anime', top: true },
  { slug: 'honkai-star-rail', code: 'HSR', name: 'Honkai: Star Rail', dev: 'HoYoverse', price: 16000, cat: 'RPG & Anime' },
  { slug: 'wuthering-waves', code: 'WW', name: 'Wuthering Waves', dev: 'Kuro Games', price: 16000, cat: 'RPG & Anime' },
  { slug: 'zenless-zone-zero', code: 'ZZZ', name: 'Zenless Zone Zero', dev: 'HoYoverse', price: 16000, cat: 'RPG & Anime' },
  { slug: 'honkai-impact-3rd', code: 'HI3', name: 'Honkai Impact 3rd', dev: 'HoYoverse', price: 16000, cat: 'RPG & Anime' },
  { slug: 'blue-archive', code: 'BA', name: 'Blue Archive', dev: 'Nexon', price: 16000, cat: 'RPG & Anime' },
  // Casual & Strategi (Roblox pindah ke sini: sekarang top up Robux, bukan gift card)
  { slug: 'roblox', code: 'RBX', name: 'Roblox', dev: 'Roblox Corp.', price: 16000, cat: 'Casual & Strategi', top: true },
  { slug: 'brawl-stars', code: 'BRAWL', name: 'Brawl Stars', dev: 'Supercell', price: 15000, cat: 'Casual & Strategi' },
  { slug: 'clash-of-clans', code: 'COC', name: 'Clash of Clans', dev: 'Supercell', price: 15000, cat: 'Casual & Strategi' },
  { slug: 'clash-royale', code: 'CR', name: 'Clash Royale', dev: 'Supercell', price: 15000, cat: 'Casual & Strategi' },
  { slug: 'stumble-guys', code: 'STUMBLE', name: 'Stumble Guys', dev: 'Kitka Games', price: 15000, cat: 'Casual & Strategi' },
  { slug: 'minecraft', code: 'MC', name: 'Minecraft', dev: 'Mojang', price: 39000, cat: 'Casual & Strategi' },
];

const PROMO = { code: 'KANCABONUS', percent: 8, label: 'Bonus Stage' };

const HERO_SLIDES = [
  { tag: 'BONUS STAGE', title: 'KODE <span class="text-kanca-ember">KANCABONUS</span><br>HEMAT 8%', cta: 'KLAIM BONUS', href: 'promo.html', code: 'PROMO_GFX' },
  { tag: 'TOP GAME', title: 'DIAMOND <span class="text-kanca-ember">MLBB</span><br>MULAI RP 1.900', cta: 'TOP UP SEKARANG', href: 'topup.html?game=mobile-legends', code: 'MLBB_GFX' },
  { tag: 'EVENT', title: 'TUKAR <span class="text-kanca-ember">KANCAKOIN</span><br>JADI POTONGAN', cta: 'LIHAT EVENT', href: 'promo.html#kancakoin', code: 'COIN_GFX' },
];

const RECENT_ORDERS = [
  { item: '50 Diamonds', game: 'Free Fire Max', time: '35 menit lalu' },
  { item: '140 Diamonds', game: 'Free Fire', time: '1 jam lalu' },
  { item: '86 Diamonds', game: 'Mobile Legends', time: '1 jam lalu' },
  { item: '60 UC', game: 'PUBG Mobile', time: '3 jam lalu' },
  { item: '140 Diamonds', game: 'Free Fire', time: '3 jam lalu' },
];

const rupiah = (n) => 'Rp ' + Number(n).toLocaleString('id-ID');

// Field akun per game: zone = Zone ID (teks), server = pilihan server. Default: hanya User ID.
const GAME_FORMS = {
  'mobile-legends': { full: 'Mobile Legends: Bang Bang', zone: 'Zone ID', zoneHint: '2024' },
  'genshin-impact': { server: ['Asia', 'America', 'Europe', 'TW, HK, MO'] },
  'honkai-star-rail': { server: ['Asia', 'America', 'Europe', 'TW, HK, MO'] },
  'zenless-zone-zero': { server: ['Asia', 'America', 'Europe', 'TW, HK, MO'] },
  'honkai-impact-3rd': { server: ['Asia', 'America', 'Europe', 'TW, HK, MO'] },
};

// Katalog nominal khusus (Mobile Legends, Free Fire, Free Fire Max). Game lain memakai GAME_PACKS di bawah (productsFor)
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
  'free-fire': { 'Diamonds': [[5, 1000], [12, 2000], [50, 7000], [70, 10000], [140, 20000], [355, 50000], [720, 100000]].map(([n, p]) => ({ name: n + ' Diamonds', price: p })) },
  'free-fire-max': { 'Diamonds': [[5, 1200], [12, 2300], [50, 7500], [70, 10500], [140, 21000], [355, 52000], [720, 104000]].map(([n, p]) => ({ name: n + ' Diamonds', price: p })) },
};

// Nama aset top up & nominal per game.
const GAME_PACKS = {
  // MOBA
  'arena-of-valor': ['Vouchers', [[18, 9300], [36, 18500], [90, 46000], [180, 92000], [450, 230000], [900, 460000], [1800, 920000]]],
  'league-of-legends': ['Riot Points', [[575, 64500], [1380, 150000], [2800, 300000], [5000, 535000], [6500, 690000], [13500, 1400000]], 'RP'],
  'wild-rift': ['Wild Cores', [[425, 60500], [1000, 138000], [1850, 255000], [3275, 445000], [5000, 670000], [10000, 1335000]]],
  'honor-of-kings': ['Tokens', [[80, 11000], [240, 32000], [400, 53000], [560, 74000], [1200, 158000], [2400, 315000], [4000, 520000]]],
  'pokemon-unite': ['Aeos Gems', [[60, 15000], [185, 45000], [310, 75000], [630, 150000], [1260, 300000], [3150, 740000]]],
  // Battle Royale & FPS
  'pubg-mobile': ['Unknown Cash', [[60, 18500], [325, 92500], [660, 185000], [1800, 455000], [3850, 915000], [8100, 1830000]], 'UC'],
  'blood-strike': ['Gold', [[100, 8300], [300, 24500], [500, 40500], [1000, 81000], [2000, 161000], [5000, 400000]]],
  'call-of-duty-mobile': ['COD Points', [[31, 4900], [63, 9800], [128, 19500], [321, 48500], [645, 97000], [1373, 205000], [2750, 405000]], 'CP'],
  'valorant': ['Valorant Points', [[475, 59500], [1000, 119000], [2050, 239000], [3650, 418000], [5350, 598000], [11000, 1190000]], 'VP'],
  // RPG & Anime
  'genshin-impact': ['Genesis Crystals', [[60, 16000], [330, 79000], [1090, 249000], [2240, 499000], [3880, 799000], [8080, 1599000]]],
  'honkai-star-rail': ['Oneiric Shards', [[60, 16000], [330, 79000], [1090, 249000], [2240, 499000], [3880, 799000], [8080, 1599000]]],
  'wuthering-waves': ['Lunite', [[60, 16000], [300, 79000], [980, 249000], [1980, 499000], [3280, 799000], [6480, 1599000]]],
  'zenless-zone-zero': ['Monochrome', [[60, 16000], [300, 79000], [980, 249000], [1980, 499000], [3280, 799000], [6480, 1599000]]],
  'honkai-impact-3rd': ['Crystals', [[60, 16000], [300, 79000], [980, 249000], [1980, 499000], [3280, 799000], [6480, 1599000]]],
  'blue-archive': ['Pyroxene', [[130, 16000], [310, 36000], [640, 75000], [1280, 149000], [2600, 299000], [5400, 599000]]],
  // Casual & Strategi
  'roblox': ['Robux', [[80, 16000], [400, 79000], [800, 158000], [1700, 315000], [4500, 790000], [10000, 1750000]]],
  'brawl-stars': ['Gems', [[30, 15000], [80, 38000], [170, 76000], [360, 152000], [950, 380000], [2000, 760000]]],
  'clash-of-clans': ['Gems', [[80, 15000], [500, 75000], [1200, 150000], [2500, 300000], [6500, 750000], [14000, 1500000]]],
  'clash-royale': ['Gems', [[80, 15000], [500, 75000], [1200, 150000], [2500, 300000], [6500, 750000], [14000, 1500000]]],
  'stumble-guys': ['Gems', [[100, 15000], [300, 45000], [600, 90000], [1250, 180000], [2600, 360000], [6800, 900000]]],
  'minecraft': ['Minecoins', [[320, 39000], [1020, 119000], [1720, 199000], [3500, 399000]]],
};

function productsFor(g) {
  if (PRODUCTS[g.slug]) return PRODUCTS[g.slug];
  const [tab, packs, unit = tab] = GAME_PACKS[g.slug] || ['Diamonds', [[1, g.price]]];
  const last = packs.length - 1, best = last >= 5 ? 3 : Math.min(2, last - 1);
  return { [tab]: packs.map(([amt, price], i) => ({
    name: amt.toLocaleString('id-ID') + ' ' + unit,
    price,
    tag: i === last && last > 0 ? 'SULTAN PACK' : i === best ? 'BEST VALUE' : undefined,
  })) };
}

const PAYMENTS = [
  // Semua metode FREE ADMIN (fee: 0). wallet: true = minta nomor e-wallet sebelum bayar (demo, nomor bebas).
  { id: 'qris', name: 'QRIS (Semua E-Wallet & M-Banking)', short: 'QRIS', desc: 'BCA, Mandiri, BRI, GoPay, OVO, ShopeePay, DANA', fee: 0, badge: 'TERCEPAT' },
  { id: 'gopay', name: 'GoPay Wallet Direct', short: 'GOPAY', desc: 'Auto verifikasi tanpa upload bukti', fee: 0, wallet: true },
  { id: 'dana', name: 'DANA Dompet Digital', short: 'DANA', desc: 'Instan debit langsung ke aplikasi DANA', fee: 0, wallet: true },
  { id: 'ovo', name: 'OVO', short: 'OVO', desc: 'Bayar dari saldo OVO', fee: 0, wallet: true },
  { id: 'shopeepay', name: 'ShopeePay', short: 'SPAY', desc: 'Gunakan koin Shopee yang tersedia', fee: 0, wallet: true },
];

const NICKNAMES = ['KancaGamer_ID', 'PixelHunter', 'NovaStriker', 'ArcadeKing', 'LunaBlade', 'CyberRonin', 'MochiSquad', 'BitWarrior'];
const COIN_RATE = 500; // 1 KancaKoin per Rp 500 total bayar

/* ---------- Merek & logo ---------- */
const BRAND = {
  name: 'KANCAGEM',
  tagline: 'TOP UP GAME',
  logo: 'assets/logo/logo-mark.svg',
};

/* ---------- Aturan reward (satu-satunya sumber angka) ---------- */
const WELCOME_COINS = 450;   
const REFERRAL_COINS = 100;  
const VOUCHER_DAYS = 30;     
// Level dihitung dari total koin yang pernah DIDAPAT dari transaksi (bukan saldo), jadi tidak turun saat koin ditukar.
// Bonus level menambah koin dari pembelian: koin dasar x (1 + bonus).
const LEVELS = [
  { lv: 1, name: 'ROOKIE', min: 0, bonus: 0 },
  { lv: 2, name: 'PLAYER', min: 300, bonus: 0.15 },
  { lv: 3, name: 'LEGEND', min: 1000, bonus: 0.30 },
];

/* ---------- Promo, KancaKoin & voucher ---------- */
const inDays = (d) => Date.now() + d * 864e5; // tanggal berakhir relatif agar demo selalu aktif
const PROMOS = [
  { code: 'KANCABONUS', game: 'mobile-legends', games: null, kind: 'diskon', percent: 8, tag: '-8% FLASH', until: inDays(1), title: 'Diskon Weekly Diamond Pass MLBB', desc: 'Potongan harga langsung untuk langganan mingguan Mobile Legends tanpa batas kuota harian. Kode berlaku untuk semua game.' },
  { code: 'WUWAPOWER', game: 'wuthering-waves', games: ['wuthering-waves'], kind: 'event', bonusCoin: 50, until: inDays(5), title: 'Bonus Koin Event Banner Wuthering Waves', desc: 'Ekstra +50 KancaKoin untuk pembelian Lunite Subscription atau Astrite Pack pilihan.' },
  { code: 'STARRAIL88', game: 'honkai-star-rail', games: ['honkai-star-rail'], kind: 'cashback', bonusCoin: 40, until: inDays(8), title: 'Cashback QRIS Honkai: Star Rail', desc: 'Cashback otomatis masuk ke dompet koin untuk setiap pembayaran via QRIS Instan.' },
  { code: 'VALORANTVP', game: 'valorant', games: ['valorant'], kind: 'diskon', percent: 10, max: 35000, tag: '-10% SPECIAL', until: inDays(3), title: 'Flash Sale Valorant Points Bundle', desc: 'Hemat hingga Rp 35.000 untuk bundle skin senjata edisi khusus.' },
  { code: 'GENSHINCOIN', game: 'genshin-impact', games: ['genshin-impact'], kind: 'event', bonusCoin: 60, until: inDays(12), title: 'Blessing of the Welkin Moon Promo', desc: 'Top up instan dengan garansi harga termurah dan poin loyalty reward ganda.' },
  { code: 'FFBOOYAH', game: 'free-fire', games: ['free-fire', 'free-fire-max'], kind: 'cashback', bonusCoin: 30, until: inDays(2), title: 'Free Fire Max Elite Pass Cashback', desc: 'Cashback koin untuk upgrade pass akhir pekan secara otomatis.' },
];

// Hitung efek kode promo untuk game & harga tertentu
function calcPromo(code, slug, price) {
  const p = PROMOS.find((x) => x.code === code);
  if (!p) return { ok: false, reason: 'Kode tidak berlaku.' };
  if (p.until < Date.now()) return { ok: false, reason: 'Promo sudah berakhir.' };
  if (p.games && !p.games.includes(slug)) {
    return { ok: false, reason: 'Kode hanya berlaku untuk ' + p.games.map((s) => (GAMES.find((g) => g.slug === s) || {}).name).join(' / ') + '.' };
  }
  const discount = p.percent ? Math.min(Math.round((price * p.percent) / 100), p.max || Infinity) : 0;
  return { ok: true, promo: p, discount, bonusCoin: p.bonusCoin || 0 };
}

const VOUCHER_TIERS = [
  { cost: 100, amount: 2000, min: 20000, tier: 'TIER 1', note: 'Minimal transaksi Rp 20.000 untuk semua judul game top up di katalog.' },
  { cost: 250, amount: 5500, min: 50000, tier: 'REKOMENDASI', badge: 'POPULER', note: 'Minimal transaksi Rp 50.000 untuk semua kategori top-up.' },
  { cost: 500, amount: 12000, min: 100000, tier: 'HEMAT MAKSIMAL', badge: 'BEST VALUE', note: 'Minimal transaksi Rp 100.000, potongan terbesar per koin.' },
];