# KancaGem — Web Top Up Game

Website top up game bertema pixel/arcade. Pembeli memasukkan ID game, memilih nominal, membayar lewat QRIS, lalu item masuk otomatis. Dibuat dengan HTML, Tailwind CSS (CDN), dan JavaScript biasa, tanpa build tool dan tanpa backend.

> **Status: versi demo.** Pembayaran QRIS, pengecekan nickname, akun, dan pengiriman item adalah simulasi. Semua data tersimpan di browser (`localStorage`), belum ada server dan database.

## Cara menjalankan

1. Buka `index.html` langsung di browser, atau jalankan server lokal agar lebih rapi:
   ```bash
   python3 -m http.server 8000
   ```
   lalu buka `http://localhost:8000`.
2. Butuh internet karena Tailwind CSS dan Google Fonts dimuat dari CDN.

## Daftar halaman

| File | Fungsi |
| --- | --- |
| `index.html` | Beranda: hero, pencarian, katalog per kategori, pembelian terakhir, cara beli, cek pesanan |
| `katalog.html` | Semua game dengan pencarian dan filter kategori |
| `topup.html?game=<slug>` | Top up: isi ID akun, pilih nominal, pilih pembayaran, kode promo, ringkasan |
| `invoice.html?id=KG-XXXXXXXX` | Invoice: QRIS, timer 15 menit, **layar memproses** (tahap demi tahap), **layar berhasil** (struk + hadiah koin + level), lacak pesanan lain |
| `promo.html` | Daftar promo, dompet KancaKoin + level member, tukar koin jadi voucher, voucher saya, riwayat koin |
| `alat.html#<alat>` | Alat pemain: `winrate`, `kd`, `spin`, `nominal`, `langganan` |
| `akun.html` | Daftar/masuk, riwayat pesanan, saldo koin, kode referral |
| `referral.html` | Referral: cara kerja, kode milikmu (setelah login) dan klaim kode teman; bisa dibuka **tanpa login** |
| `tentang.html` | Tentang toko, FAQ, syarat & ketentuan, kebijakan privasi |
| `bantuan.html` | Pusat Bantuan: 19 FAQ masalah top up (pembayaran, ID akun, pengiriman, promo, keamanan) dengan pencarian dan filter; edit array `FAQ` di `js/bantuan.js` |

## Struktur folder

```
KancaGem-web-ecommerce/
├── index.html, katalog.html, topup.html, invoice.html,
│   promo.html, alat.html, akun.html, referral.html, tentang.html, bantuan.html
├── css/custom.css          # PALET warna (CSS variable), komponen, aturan mobile, animasi (diberi nomor bagian 1-6)
├── js/
│   ├── tailwind-config.js  # token Tailwind: warna, font, bayangan pixel (shadow-pixel), lebar halaman (max-w-page)
│   ├── utils.js            # fungsi pembantu: select, escapeHtml, readStorage, rupiah, formatDate, copyText
│   ├── data.js             # data game, produk, pembayaran, promo; BRAND (logo); aturan reward (COIN_RATE, LEVELS, VOUCHER_TIERS)
│   ├── reward.js           # sistem reward: getCoins, addCoins, getLevel, redeemVoucher, claimReferralCode, dst.
│   ├── main.js             # kerangka semua halaman: ikon, header, menu, footer, menu bawah (ponsel), tombol WhatsApp
│   ├── effects.js          # hiasan: latar bergerak & popup pembelian terakhir
│   ├── katalog.js          # katalog game, pencarian, slide hero (index.html dan katalog.html)
│   ├── topup.js            # logika halaman top up
│   ├── invoice.js          # logika invoice, QR simulasi, timer, layar memproses & berhasil
│   ├── promo.js            # dompet koin, filter promo, tukar voucher
│   ├── alat.js             # kalkulator alat pemain
│   ├── akun.js             # akun, riwayat, kode referral
│   ├── referral.js         # halaman referral (tanpa login)
│   └── bantuan.js          # daftar FAQ + pencarian
└── assets/
    ├── logo/               # logo-mark.svg (placeholder, GANTI dengan logomu) + favicon.svg
    └── games/, icons/, payments/   # masih kosong, menunggu gambar
```

## Panduan membaca kode (untuk pemula)

Kode ditulis supaya mudah diikuti. Kebiasaan yang dipakai di semua file JS:

- **Satu file = satu tugas.** Judul di bagian atas tiap file menjelaskan isinya. Urutan file JS di setiap halaman: `utils.js` → `data.js` → `reward.js` → `main.js` → `effects.js` → file khusus halaman (contoh `topup.js`).
- **Fungsi biasa dengan nama jelas**, ditulis `function namaFungsi() { ... }`. Nama diawali kata kerja: `renderSummary`, `getTotalDiscount`, `placeOrder`.
- **`if / else` dan perulangan biasa**, bukan rantai ternary atau trik satu baris. Satu baris = satu langkah.
- **Nama variabel lengkap** (`order`, `payment`, `discount`), bukan satu huruf.
- **Komentar bahasa Indonesia** menjelaskan "kenapa", bukan hanya "apa".
- **Satu objek status per halaman** (contoh `topupState` di `topup.js`). Setiap kali berubah, fungsi `renderAll()` menggambar ulang layar.
- **Teks dari pengguna** selalu lewat `escapeHtml()` sebelum dimasukkan ke `innerHTML`.

Tailwind: kelas dipakai langsung di HTML. Kelas yang diulang-ulang dipersingkat lewat `js/tailwind-config.js` (`shadow-pixel`, `max-w-page`, `bg-kanca-lime`) atau diberi nama di bagian atas file JS (contoh `ITEM_SELECTED_CLASS`). CSS di luar Tailwind ada di `css/custom.css` dengan nomor bagian di judulnya.

## Cara mengubah isi

- **Tambah atau ubah game:** edit array `GAMES` di `js/data.js` (`slug`, `code`, `name`, `dev`, `price`, `cat`, `top`). Tambah kategori baru di `CATEGORIES`. Jumlah game per kategori, total judul di beranda ("N Judul"), dan harga "MULAI" dihitung otomatis dari `GAMES`, jadi tidak ada angka yang perlu diubah manual. `top: true` memasukkan game ke bagian SELECT PLAYER (pas 7 game agar satu baris).
- **Nominal & nama aset top up:** `PRODUCTS` (Mobile Legends, Free Fire, Free Fire Max) dan `GAME_PACKS` (semua game lain: nama aset seperti Robux, VP, UC, Genesis Crystals + daftar jumlah & harga) di `js/data.js`. Harga paket pertama sebaiknya sama dengan `price` game di `GAMES`.
- **Form akun per game** (Zone ID, pilihan server): `GAME_FORMS` di `js/data.js`.
- **Metode bayar dan biaya admin:** `PAYMENTS` di `js/data.js`.
- **Promo:** `PROMOS` di `js/data.js`. Tanggal berakhir dibuat relatif (`daysFromNow`) supaya demo selalu aktif; ganti dengan tanggal asli saat produksi.

## Kode promo (demo)

| Kode | Berlaku untuk | Efek |
| --- | --- | --- |
| `KANCABONUS` | Semua game | Diskon 8% |
| `VALORANTVP` | Valorant | Diskon 10% (maks. Rp 35.000) |
| `WUWAPOWER` | Wuthering Waves | +50 KancaKoin |
| `STARRAIL88` | Honkai: Star Rail | +40 KancaKoin |
| `GENSHINCOIN` | Genshin Impact | +60 KancaKoin |
| `FFBOOYAH` | Free Fire / Free Fire Max | +30 KancaKoin |

## Sistem reward (KancaKoin)

Semua angka ada di `js/data.js`, logikanya di `js/reward.js`.

| Aturan | Nilai |
| --- | --- |
| Dapat koin | 1 koin per Rp 500 total bayar (`COIN_RATE`), **hanya setelah pembayaran berhasil** (sekali per pesanan) |
| Bonus level | Koin dasar x (1 + bonus). Level 1 ROOKIE +0%, Level 2 PLAYER +15% (butuh 300 koin didapat), Level 3 LEGEND +30% (1.000 koin didapat) |
| Level dihitung dari | Total koin yang pernah **didapat** dari transaksi, bukan saldo, jadi tidak turun saat koin ditukar |
| Bonus promo | Kode seperti `WUWAPOWER` menambah koin apa adanya (tidak ikut dikali bonus level) |
| Bonus awal | 450 koin untuk pengunjung baru. Referral +100 koin (tiap kode sekali klaim; mode demo menerima kode apa saja) |
| Tukar koin | 100 koin = voucher Rp 2.000 (min. Rp 20.000), 250 = Rp 5.500 (min. Rp 50.000), 500 = Rp 12.000 (min. Rp 100.000) |
| Voucher | Berlaku 30 hari, sekali pakai, satu voucher per transaksi top up. Kalau pesanan kedaluwarsa tanpa dibayar, voucher **dikembalikan otomatis** |
| Riwayat | Semua perubahan koin tercatat (60 terakhir) dan tampil di halaman Promo |

## Alur pembayaran (demo)

Semua metode **free admin**. ID game bebas (nickname dibuat otomatis).

- **E-wallet (GoPay/DANA/OVO/ShopeePay):** pilih nominal → pilih metode → isi nomor e-wallet (bebas) → `invoice.html` langsung masuk **layar memproses** → **layar berhasil**.
- **QRIS:** `invoice.html` menampilkan QR (status **menunggu**) → tombol "Cek Status Pembayaran" → layar memproses → layar berhasil.

Layar memproses 4 tahap (tepat 5 detik, lalu otomatis berhasil; kalau halaman dimuat ulang, lanjut dari tahap terakhir), layar berhasil berisi struk, hadiah koin, level, target voucher; invoice lalu berstatus **sukses**.

## Aturan lain

- Pesanan kedaluwarsa dalam **15 menit** jika belum dibayar.
- Nickname dibuat dari hitungan ID (simulasi), bukan dari server game.
- Tombol "Cek Status Pembayaran" di invoice menganggap pembayaran sudah diterima (mode simulasi).

## Mengganti logo

Logo sekarang placeholder (gem pixel). Cara menggantinya:

1. Siapkan logo persegi (1:1), SVG atau PNG, minimal 128x128 px untuk PNG.
2. **Timpa** file `assets/logo/logo-mark.svg` dengan filemu (nama sama), atau taruh filemu di `assets/logo/` lalu ubah `BRAND.logo` di `js/data.js`.
3. Timpa juga `assets/logo/favicon.svg` untuk ikon tab browser.
4. Nama dan slogan teks (`KANCAGEM` / `TOP UP GAME`) juga ada di `BRAND` di `js/data.js`.

Logo tampil di header, footer, kartu hero beranda, dan layar memproses pembayaran. Kalau file logo tidak ditemukan, otomatis tampil ubin cadangan "KG".

## Data di browser (`localStorage`)

| Kunci | Isi |
| --- | --- |
| `kg-coins` | Saldo KancaKoin |
| `kg-lifetime` | Total koin yang pernah didapat dari transaksi (penentu level) |
| `kg-coin-log` | Riwayat perubahan koin |
| `kg-vouchers` | Voucher yang dimiliki (dengan tanggal berakhir) |
| `kg-orders` | Semua pesanan top up |
| `kg-users`, `kg-user` | Akun dan sesi masuk (demo: email wajib @gmail.com, password bebas dan tidak disimpan) |
| `kg-ref-codes` | Daftar kode referral yang sudah diklaim (tiap kode sekali) |

## Desain

- **Warna:** default mode gelap midnight-biru (latar #0A0F1F), teal sebagai aksen, coral sebagai warna aksi/tombol. Tampilan tunggal gelap (tanpa saklar siang/malam). Nilainya ada di `css/custom.css` (variabel) dan `js/tailwind-config.js`.
- **Font (3 keluarga):**
  - *Pixelify Sans* (utama, pixel): judul, label, tombol, badge.
  - *Space Mono* (pengisi/data): harga, angka, ID, kode, kolom isian.
  - *DM Sans* (penjelasan): paragraf, deskripsi, FAQ.
- **Mobile:** menu bawah 5 tab, area aman iPhone, kolom isian 16px (anti auto-zoom), target sentuh 40–44px.

## Yang belum dikerjakan

- Logo asli (sekarang placeholder di `assets/logo/`).
- Gambar dan ikon (sampai sekarang placeholder `[KODE]`): isi folder `assets/games`, `assets/icons`, `assets/payments`.
- Reward yang aman: koin, level, dan voucher masih di `localStorage`, jadi bisa diubah lewat DevTools. Untuk produksi, pindahkan logika `js/reward.js` ke server.
- Metode bayar selain QRIS (GoPay, DANA, OVO, ShopeePay) masih menampilkan halaman QRIS yang sama.
- Backend nyata: pembayaran QRIS asli, pengecekan nickname ke server game, pengiriman item otomatis, akun dengan password aman.
- Fitur "Cek Skin MLBB" (butuh data dari server game).

## Palet warna (v20)

Tampilan **terang dominan putih** dengan komposisi 60-30-10: **60% putih** (latar halaman, kartu, kolom isian; `#EFF0F2` untuk permukaan kedua), **30% biru** (Navy dan Royal), **10% emas** (aksi dan sorotan).

| Warna | Hex | Dipakai untuk |
| --- | --- | --- |
| Navy | `#011638` | Header, footer, bar bawah (mobile); teks utama; bingkai tegas di sekitar tombol emas |
| Royal Blue | `#0D21A1` | Judul bagian, garis & bingkai kartu, tombol aktif, badge & stiker, kotak promo/dompet KancaKoin (class `royal-zone`), judul hero |
| Putih keabuan | `#EFF0F2` | Chip, placeholder gambar, kotak slide hero, permukaan kedua |
| Emas | `#EEC643` | Tombol utama & sekunder, kotak statistik, ticker, koin, sorotan di zona navy/royal, bayangan judul hero |
| Hitam | `#141414` | Bayangan keras tombol/kotak statistik, kode QR |

Turunan: emas pekat `#805D00` untuk teks aksen kecil di atas putih (emas murni terlalu pucat di atas putih), abu-biru `#475273` untuk teks sekunder, tint royal `#707CC8` untuk garis tipis (kolom isian, pemisah).

Aturan teks: di zona terang teks navy; di zona navy dan royal teks **putih** dengan aksen emas; di atas emas teks navy. Kontras teks kecil minimal 4.5:1.

**Ganti warna dari satu tempat:** blok `PALET` di paling atas `css/custom.css`. Zona navy = class `blue-zone`, zona royal = class `royal-zone` (bisa ditambahkan ke elemen mana pun; warna di dalamnya otomatis ikut berganti). Dikecualikan dengan sengaja: tombol WhatsApp melayang tetap hijau (warna merek) dan status berhasil/gagal tetap hijau/merah.