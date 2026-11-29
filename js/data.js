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
