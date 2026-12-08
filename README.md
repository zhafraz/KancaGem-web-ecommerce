# KancaGem — Web Top Up Game

Website top up game bertema **pixel / arcade** berbasis **HTML, Tailwind CSS (CDN), dan JavaScript murni** — tanpa build tool dan tanpa backend.

> **Mode Demo:** Verifikasi nickname, pembayaran QRIS/e-wallet, akun, dan pengiriman item adalah simulasi. Semua data transaksi, akun, voucher, dan KancaKoin disimpan di `localStorage` browser.

---

## Cara Menjalankan

Jalankan server lokal di folder proyek (butuh koneksi internet untuk Tailwind CDN & Google Fonts):

```bash
python -m http.server 8000
```

Lalu buka `http://localhost:8000` di browser (atau buka `index.html` langsung).

---

## Daftar Halaman

| Halaman | Fungsi |
| --- | --- |
| `index.html` | Beranda: banner hero 3 slide (`1P`/`2P`/`3P`), pencarian, katalog game, `HI-SCORE`, dan cek pesanan |
| `katalog.html` | Katalog lengkap semua game dengan pencarian & filter kategori |
| `topup.html?game=<slug>` | Form top up: User ID/Zone, pilih nominal, metode bayar, kode promo, & ringkasan |
| `invoice.html?id=KG-XXXXXXXX` | Invoice & QRIS simulasi, timer 15 menit, layar proses bertahap, & struk hadiah koin |
| `promo.html` | Daftar promo aktif, dompet KancaKoin, penukaran voucher, level member, & riwayat koin |
| `alat.html#<alat>` | 5 kalkulator pemain: `winrate`, `kd`, `spin`, `nominal`, `langganan` |
| `akun.html` | Login/daftar demo (`@gmail.com`), riwayat pesanan, saldo koin, & kode referral |
| `referral.html` | Info referral, kode milik pengguna (setelah login), dan klaim kode teman |
| `bantuan.html` | Pusat Bantuan dengan pencarian & filter topik FAQ |
| `tentang.html` | Profil toko, FAQ singkat, syarat & ketentuan, serta kebijakan privasi |

---

## Struktur Proyek

```text
kancagem/
├── *.html                 # 10 halaman utama website
├── firebase.json          # Konfigurasi deploy Firebase Hosting
├── css/
│   └── custom.css         # Palet warna (CSS variables), komponen pixel, responsif, & animasi
├── js/
│   ├── tailwind-config.js # Token warna, font, dan shadow-pixel Tailwind
│   ├── utils.js           # Pembantu DOM, escapeHtml, localStorage, format Rupiah/tanggal
│   ├── data.js            # Data game, nominal, pembayaran, promo, banner hero, & aturan koin
│   ├── reward.js          # Logika KancaKoin, level member, voucher, & referral
│   ├── main.js            # Header, ticker pengumuman, footer, navigasi mobile, tombol WhatsApp
│   ├── effects.js         # Animasi latar pixel (bintang, berlian, koin)
│   └── <halaman>.js       # Logika khusus tiap halaman (katalog, topup, invoice, dll.)
└── assets/
    ├── banner/            # Banner promo hero (Promo1.png, Promo2.jpg, Promo3.png)
    ├── games/             # Cover 24 game (.webp)
    ├── logo/              # Logo, maskot, favicon, & ikon WhatsApp
    └── payments/          # Logo metode pembayaran (QRIS, GoPay, DANA, OVO, ShopeePay)
```

> **Urutan `<script>` di setiap halaman:** `utils.js` → `data.js` → `reward.js` → `main.js` → `effects.js` → `<halaman>.js`.

---

## Kode Promo & Reward (Demo)

| Kode | Berlaku | Efek |
| --- | --- | --- |
| `KANCABONUS` | Semua game | Diskon 8% |
| `VALORANTVP` | Valorant | Diskon 10% (maks. Rp 35.000) |
| `WUWAPOWER` | Wuthering Waves | +50 KancaKoin |
| `STARRAIL88` | Honkai: Star Rail | +40 KancaKoin |
| `GENSHINCOIN` | Genshin Impact | +60 KancaKoin |
| `FFBOOYAH` | Free Fire / Max | +30 KancaKoin |

- **KancaKoin:** dapat `1` koin tiap `Rp 500` total bayar setelah transaksi sukses (bonus awal `450` koin, referral `+100` koin).
- **Level Member:** **ROOKIE** (`+0%`), **PLAYER** (`+15%`, min. 300 koin), **LEGEND** (`+30%`, min. 1.000 koin).
- **Voucher:** tukar `100` / `250` / `500` koin jadi potongan `Rp 2.000` / `Rp 5.500` / `Rp 12.000` (berlaku 30 hari, dikembalikan otomatis jika pesanan kedaluwarsa lewat 15 menit).

---

## Desain & Palet

- **Tema Terang 60-30-10:** Putih (`#FFFFFF` / `#EFF0F2`), Biru Navy & Royal (`#011638` / `#0D21A1`), dan Emas (`#EEC643`).
- **Tipografi:** `Pixelify Sans` & `Press Start 2P` (judul/aksen arcade), `Space Grotesk` (teks baca), dan `Space Mono` (harga/angka).
