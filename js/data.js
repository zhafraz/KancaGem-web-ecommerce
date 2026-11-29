// Data statis KancaGem (harga dalam rupiah, nominal terendah per game)
const CATEGORIES = ['MOBA', 'Battle Royale', 'FPS', 'RPG & Anime', 'Strategi'];

// Jumlah judul per kategori yang ditampilkan pada tautan "Semua N"
const CATEGORY_TOTALS = { 'MOBA': 9, 'Battle Royale': 15, 'FPS': 27, 'RPG & Anime': 34, 'Strategi': 12 };

const GAMES = [
  // MOBA
  { slug: 'mobile-legends', code: 'MLBB', name: 'Mobile Legends', dev: 'Moonton', price: 1900, cat: 'MOBA', top: true },
  { slug: 'arena-of-valor', code: 'AOV', name: 'Arena of Valor', dev: 'Garena', price: 9300, cat: 'MOBA' },
  { slug: 'extraordinary-ones', code: 'EO', name: 'Extraordinary Ones', dev: 'NetEase', price: 20000, cat: 'MOBA' },
  { slug: 'heroes-evolved', code: 'HE', name: 'Heroes Evolved', dev: 'NetDragon', price: 20000, cat: 'MOBA' },
  { slug: 'league-of-legends', code: 'LOL', name: 'League of Legends PC', dev: 'Riot Games', price: 64500, cat: 'MOBA' },
  { slug: 'wild-rift', code: 'WR', name: 'Wild Rift', dev: 'Riot Games', price: 60500, cat: 'MOBA' },
  // Battle Royale
  { slug: 'free-fire', code: 'FF', name: 'Free Fire', dev: 'Garena', price: 1000, cat: 'Battle Royale', top: true },
  { slug: 'free-fire-max', code: 'FF-MAX', name: 'Free Fire Max', dev: 'Garena', price: 1200, cat: 'Battle Royale', top: true },
  { slug: 'pubg-mobile', code: 'PUBGM', name: 'PUBG Mobile', dev: 'Level Infinite', price: 18500, cat: 'Battle Royale', top: true },
  { slug: 'blood-strike', code: 'BS', name: 'Blood Strike', dev: 'NetEase', price: 8300, cat: 'Battle Royale' },
  { slug: 'farlight-84', code: 'F84', name: 'Farlight 84', dev: 'Lilith Games', price: 1100, cat: 'Battle Royale' },
  { slug: 'knives-out', code: 'KO', name: 'Knives Out', dev: 'NetEase', price: 20000, cat: 'Battle Royale' },
  // FPS
  { slug: 'call-of-duty-mobile', code: 'CODM', name: 'Call of Duty Mobile', dev: 'Garena', price: 4900, cat: 'FPS', top: true },
  { slug: 'valorant', code: 'VAL', name: 'Valorant', dev: 'Riot Games', price: 59500, cat: 'FPS', top: true },
  { slug: 'point-blank', code: 'PB', name: 'Point Blank', dev: 'Zepetto', price: 10500, cat: 'FPS' },
  { slug: 'arena-breakout', code: 'AB', name: 'Arena Breakout', dev: 'Level Infinite', price: 15500, cat: 'FPS' },
  { slug: 'marvel-rivals', code: 'MR', name: 'Marvel Rivals', dev: 'NetEase', price: 20000, cat: 'FPS' },
  { slug: 'bullet-echo', code: 'BE', name: 'Bullet Echo', dev: 'FPS', price: 22500, cat: 'FPS' },
  // RPG & Anime
  { slug: 'genshin-impact', code: 'GI', name: 'Genshin Impact', dev: 'HoYoverse', price: 21000, cat: 'RPG & Anime', top: true },
  { slug: 'honkai-star-rail', code: 'HSR', name: 'Honkai: Star Rail', dev: 'HoYoverse', price: 21000, cat: 'RPG & Anime' },
  { slug: 'wuthering-waves', code: 'WW', name: 'Wuthering Waves', dev: 'Kuro Games', price: 16000, cat: 'RPG & Anime' },
  { slug: 'zenless-zone-zero', code: 'ZZZ', name: 'Zenless Zone Zero', dev: 'HoYoverse', price: 16000, cat: 'RPG & Anime' },
  { slug: 'blue-archive', code: 'BA', name: 'Blue Archive', dev: 'Nexon', price: 15000, cat: 'RPG & Anime' },
  { slug: 'honkai-impact-3', code: 'HI3', name: 'Honkai Impact 3rd', dev: 'HoYoverse', price: 16000, cat: 'RPG & Anime' },
  // Strategi
  { slug: 'magic-chess-go-go', code: 'MCGG', name: 'Magic Chess Go Go', dev: 'Moonton', price: 1000, cat: 'Strategi' },
  { slug: 'clash-of-clans', code: 'COC', name: 'Clash of Clans', dev: 'Supercell', price: 16000, cat: 'Strategi' },
  { slug: 'clash-royale', code: 'CR', name: 'Clash Royale', dev: 'Supercell', price: 15000, cat: 'Strategi' },
  { slug: 'rise-of-kingdoms', code: 'ROK', name: 'Rise of Kingdoms', dev: 'Lilith Games', price: 14000, cat: 'Strategi' },
  { slug: 'lords-mobile', code: 'LM', name: 'Lords Mobile', dev: 'IGG', price: 15000, cat: 'Strategi' },
  { slug: 'state-of-survival', code: 'SOS', name: 'State of Survival', dev: 'FunPlus', price: 15000, cat: 'Strategi' },
];

const PROMO = { code: 'KANCABONUS', percent: 8, label: 'Bonus Stage' };

const HERO_SLIDES = [
  { tag: 'BONUS STAGE', title: 'KODE <span class="text-kanca-orange">KANCABONUS</span><br>HEMAT 8%', cta: 'KLAIM BONUS', href: 'promo.html', code: 'PROMO_GFX' },
  { tag: 'TOP GAME', title: 'DIAMOND <span class="text-kanca-orange">MLBB</span><br>MULAI RP 1.900', cta: 'TOP UP SEKARANG', href: 'topup.html?game=mobile-legends', code: 'MLBB_GFX' },
  { tag: 'EVENT', title: 'TUKAR <span class="text-kanca-orange">KANCAKOIN</span><br>JADI POTONGAN', cta: 'LIHAT EVENT', href: 'promo.html#kancakoin', code: 'COIN_GFX' },
];

const RECENT_ORDERS = [
  { item: '50 Diamonds', game: 'Free Fire Max', time: '35 menit lalu' },
  { item: '140 Diamonds', game: 'Free Fire', time: '1 jam lalu' },
  { item: '170 Diamonds', game: 'Magic Chess Go Go', time: '1 jam lalu' },
  { item: '633 + 83 Diamonds', game: 'Mobile Legends Malaysia', time: '3 jam lalu' },
  { item: '140 Diamonds', game: 'Free Fire', time: '3 jam lalu' },
];

const rupiah = (n) => 'Rp ' + Number(n).toLocaleString('id-ID');

/* ---------- Halaman Top Up ---------- */
// Field akun per game: zone = Zone ID (teks), server = pilihan server. Default: hanya User ID.
const GAME_FORMS = {
  'mobile-legends': { full: 'Mobile Legends: Bang Bang', zone: 'Zone ID', zoneHint: '2024' },
  'genshin-impact': { server: ['Asia', 'America', 'Europe', 'TW, HK, MO'], currency: 'Genesis Crystals' },
  'honkai-star-rail': { server: ['Asia', 'America', 'Europe', 'TW, HK, MO'], currency: 'Oneiric Shards' },
  'zenless-zone-zero': { server: ['Asia', 'America', 'Europe', 'TW, HK, MO'], currency: 'Monochrome' },
  'wuthering-waves': { currency: 'Lunite' },
  'valorant': { currency: 'VP' },
  'call-of-duty-mobile': { currency: 'CP' },
  'pubg-mobile': { currency: 'UC' },
};

// Katalog nominal khusus; game lain memakai generator dari harga terendah (productsFor)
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

function productsFor(g) {
  if (PRODUCTS[g.slug]) return PRODUCTS[g.slug];
  const cur = (GAME_FORMS[g.slug] || {}).currency || 'Diamonds';
  const steps = [[1, 10], [3, 30], [6, 60], [12, 130], [25, 280], [50, 580], [100, 1200]];
  return { 'Top Up': steps.map(([m, amt], i) => ({
    name: amt + ' ' + cur,
    price: Math.round((g.price * m * (1 - i * 0.015)) / 100) * 100,
    tag: i === 3 ? 'BEST VALUE' : i === 6 ? 'SULTAN PACK' : undefined,
  })) };
}

const PAYMENTS = [
  { id: 'qris', name: 'QRIS (Semua E-Wallet & M-Banking)', short: 'QRIS', desc: 'BCA, Mandiri, BRI, GoPay, OVO, ShopeePay, DANA', fee: 0, badge: 'TERCEPAT' },
  { id: 'gopay', name: 'GoPay Wallet Direct', short: 'GOPAY', desc: 'Auto verifikasi tanpa upload bukti', fee: 500 },
  { id: 'dana', name: 'DANA Dompet Digital', short: 'DANA', desc: 'Instan debit langsung ke aplikasi DANA', fee: 500 },
  { id: 'ovo', name: 'OVO', short: 'OVO', desc: 'Bayar dari saldo OVO', fee: 500 },
  { id: 'shopeepay', name: 'ShopeePay', short: 'SPAY', desc: 'Gunakan koin Shopee yang tersedia', fee: 500 },
];

const NICKNAMES = ['KancaGamer_ID', 'PixelHunter', 'NovaStriker', 'ArcadeKing', 'LunaBlade', 'CyberRonin', 'MochiSquad', 'BitWarrior'];
const COIN_RATE = 900; // 1 KancaKoin per Rp 900 total bayar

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
  { cost: 100, amount: 2000, min: 20000, tier: 'TIER 1', note: 'Minimal transaksi Rp 20.000 untuk semua judul game di katalog.' },
  { cost: 250, amount: 5500, min: 50000, tier: 'REKOMENDASI', badge: 'POPULER', note: 'Minimal transaksi Rp 50.000 untuk semua kategori top-up.' },
  { cost: 500, amount: 12000, min: 100000, tier: 'HEMAT MAKSIMAL', badge: 'BEST VALUE', note: 'Minimal transaksi Rp 100.000 tanpa batas kuota harian.' },
];

// Penyimpanan saldo & voucher (localStorage). Pengunjung baru dapat bonus awal 450 koin.
const getCoins = () => { try { return Number(localStorage.getItem('kg-coins')) || 0; } catch (e) { return 0; } };
const setCoins = (n) => { try { localStorage.setItem('kg-coins', String(Math.max(0, n))); } catch (e) {} };
const getVouchers = () => { try { return JSON.parse(localStorage.getItem('kg-vouchers') || '[]'); } catch (e) { return []; } };
const saveVouchers = (v) => { try { localStorage.setItem('kg-vouchers', JSON.stringify(v)); } catch (e) {} };
try { if (localStorage.getItem('kg-coins') === null) localStorage.setItem('kg-coins', '450'); } catch (e) {}
