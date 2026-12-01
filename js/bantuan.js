// ============================================================
// bantuan.js - Pusat Bantuan (bantuan.html)
//
// Mau menambah atau mengubah pertanyaan? Edit daftar FAQ di bawah.
// Setiap pertanyaan punya:
//   category = kelompok (jadi tombol penyaring)
//   question = pertanyaannya
//   answer   = jawabannya (boleh memakai tag HTML seperti <b> dan <a>)
// ============================================================

const FAQ = [
  // ----- Pembayaran -----
  {
    category: 'Pembayaran',
    question: 'Sudah bayar QRIS tapi status masih "menunggu". Bagaimana?',
    answer: 'Tunggu 1–5 menit, lalu tekan <b>Cek Status Pembayaran</b> di halaman invoice. Pastikan nominal yang kamu bayar sama dengan total di invoice. Kalau saldo sudah terpotong tapi status belum berubah lebih dari 15 menit, kirim bukti bayar dan kode pesanan (KG-…) ke WhatsApp.',
  },
  {
    category: 'Pembayaran',
    question: 'QRIS kedaluwarsa sebelum sempat dibayar.',
    answer: 'Pesanan yang belum dibayar kedaluwarsa otomatis dalam <b>15 menit</b>. Buat pesanan baru dan jangan membayar QR lama. Voucher yang sempat dipakai akan dikembalikan otomatis.',
  },
  {
    category: 'Pembayaran',
    question: 'Nominal yang saya bayar salah (kurang atau lebih).',
    answer: 'Aplikasi pembayaran biasanya menolak QRIS dengan nominal yang berbeda dari tagihan. Kalau dana sudah terpotong, kirim bukti bayar dan kode pesanan ke WhatsApp agar dicek.',
  },
  {
    category: 'Pembayaran',
    question: 'Metode pembayaran apa saja yang bisa dipakai?',
    answer: 'QRIS dari e-wallet atau m-banking apa saja: DANA, GoPay, OVO, ShopeePay, dan aplikasi bank. Biaya admin (kalau ada) tampil di ringkasan sebelum kamu bayar.',
  },
  {
    category: 'Pembayaran',
    question: 'Bisakah pesanan dibatalkan atau minta refund?',
    answer: 'Belum dibayar: biarkan saja, pesanan kedaluwarsa sendiri. Sudah dibayar dan item sudah masuk: tidak bisa dibatalkan. Kalau pesanan gagal diproses, dana kembali ke saldo.',
  },

  // ----- ID & Akun -----
  {
    category: 'ID & Akun',
    question: 'Saya salah memasukkan ID. Item masuk ke akun lain!',
    answer: 'Item selalu dikirim ke ID yang kamu isi, dan item yang sudah masuk tidak bisa ditarik kembali. Cek ID, Zone/Server, dan nickname sebelum membayar. Kalau terlanjur salah, hubungi WhatsApp secepatnya, tapi pengembalian tidak dijamin.',
  },
  {
    category: 'ID & Akun',
    question: 'Di mana saya melihat User ID dan Zone ID?',
    answer: 'Umumnya di menu profil dalam game. <b>Mobile Legends:</b> ID dan Zone ditulis seperti 123456789 (1234). <b>Free Fire:</b> ID ada di profil. <b>Genshin Impact:</b> UID tampil di pojok kanan bawah layar, lalu pilih server yang sesuai. <b>Valorant:</b> Riot ID berformat Nama#TAG. Letak menu bisa berubah mengikuti versi game.',
  },
  {
    category: 'ID & Akun',
    question: 'ID tidak ditemukan atau nickname tidak muncul.',
    answer: 'Periksa angka yang tertukar, spasi di awal atau akhir, dan Zone/Server. Pastikan juga region akunmu sesuai halaman game yang dipilih, misalnya Mobile Legends Indonesia berbeda dengan Malaysia.',
  },
  {
    category: 'ID & Akun',
    question: 'Apakah saya harus memberikan password atau login?',
    answer: 'Tidak. Top up hanya butuh ID tujuan. Kami tidak pernah meminta password, kode OTP, atau kode verifikasi.',
  },
  {
    category: 'ID & Akun',
    question: 'Bisa top up untuk akun di region atau server lain?',
    answer: 'Tidak. Setiap produk hanya berlaku untuk region dan server yang tertulis di halaman game. Pilih halaman yang sama dengan region akunmu.',
  },

  // ----- Pengiriman -----
  {
    category: 'Pengiriman',
    question: 'Berapa lama item masuk setelah bayar?',
    answer: 'Pengiriman otomatis 24 jam tanpa menunggu admin. Biasanya item masuk dalam hitungan detik sampai beberapa menit setelah pembayaran berhasil.',
  },
  {
    category: 'Pengiriman',
    question: 'Status sukses tapi diamond belum muncul di game.',
    answer: 'Keluar dari game lalu masuk lagi, tunggu beberapa menit, dan cek riwayat transaksi atau inbox di dalam game. Beberapa game baru menampilkan item setelah login ulang. Kalau lebih dari 30 menit belum masuk, kirim kode pesanan ke WhatsApp.',
  },
  {
    category: 'Pengiriman',
    question: 'Pesanan gagal, apa yang terjadi dengan uang saya?',
    answer: 'Dana kembali ke saldo. Penyebab umum: ID tidak valid, server game sedang maintenance, atau gangguan dari penyedia. Kamu bisa mencoba memesan lagi setelah beberapa saat.',
  },
  {
    category: 'Pengiriman',
    question: 'Game sedang maintenance, apakah pesanan saya hilang?',
    answer: 'Tidak hilang. Selama server game maintenance, pengiriman bisa tertunda atau gagal. Cek status di halaman Cek Pesanan, dan bila gagal dana kembali ke saldo.',
  },
  {
    category: 'Pengiriman',
    question: 'Apakah ada bonus top up pertama (double diamond)?',
    answer: 'Beberapa game punya bonus pembelian pertama dari publisher yang berlaku per nominal. Bonus ditentukan publisher dan tampil pada nominal di halaman top up, bukan dari toko.',
  },

  // ----- Promo & Koin -----
  {
    category: 'Promo & Koin',
    question: 'Kode promo tidak bisa dipakai.',
    answer: 'Cek penulisan kode, game yang berlaku (misalnya <b>VALORANTVP</b> hanya untuk Valorant), serta masa berlakunya. Satu pesanan hanya bisa memakai satu voucher.',
  },
  {
    category: 'Promo & Koin',
    question: 'Kapan KancaKoin masuk dan bagaimana cara menukarnya?',
    // Angka diambil dari data.js (COIN_RATE, VOUCHER_TIERS, VOUCHER_DAYS) supaya selalu sama dengan aturan asli
    answer: 'Koin dihitung 1 koin per Rp ' + formatNumber(COIN_RATE) + ' total bayar, hanya setelah pembayaran berhasil dan sekali per pesanan. Tukar di halaman <a class="underline" href="promo.html#kancakoin">Promo</a>: ' + VOUCHER_TIERS[0].cost + ' koin jadi voucher ' + rupiah(VOUCHER_TIERS[0].amount) + ', berlaku ' + VOUCHER_DAYS + ' hari untuk top up game.',
  },

  // ----- Keamanan -----
  {
    category: 'Keamanan',
    question: 'Apakah aman top up di sini?',
    answer: 'Kami hanya meminta ID tujuan, tidak pernah password, OTP, atau kode verifikasi. Waspadai akun yang mengaku admin lalu meminta sandi atau uang di luar halaman bayar.',
  },
  {
    category: 'Keamanan',
    question: 'Bagaimana cara mengecek status pesanan?',
    answer: 'Buka <a class="underline" href="invoice.html">Cek Pesanan</a> dan masukkan kode yang diawali KG- dari halaman bayar.',
  },
];


// ---------- Penyaring ----------
let selectedCategory = 'Semua';   // kategori yang dipilih
let searchText = '';              // kata kunci pencarian (huruf kecil)

// Daftar kategori: "Semua" + kategori unik dari FAQ
function getFaqCategories() {
  const categories = ['Semua'];
  FAQ.forEach(function (item) {
    if (!categories.includes(item.category)) {
      categories.push(item.category);
    }
  });
  return categories;
}

function renderFaqChips() {
  let html = '';
  getFaqCategories().forEach(function (category) {
    let stateClass = 'bg-surface hover:bg-sub';
    if (category === selectedCategory) {
      stateClass = 'chip-on';
    }
    html += '<button data-c="' + category + '" class="' + stateClass + ' shrink-0 rounded-lg border border-line px-4 py-1.5 text-[13px] font-semibold">' + category + '</button>';
  });
  select('#faq-chips').innerHTML = html;

  selectAll('#faq-chips [data-c]').forEach(function (button) {
    button.addEventListener('click', function () {
      selectedCategory = button.dataset.c;
      renderFaq();
    });
  });
}

function buildFaqItem(item) {
  return `
    <details class="pxl-card group p-4">
      <summary class="flex cursor-pointer list-none items-start justify-between gap-3 text-[14px] font-bold">
        <span>${item.question}</span>
        <span class="font-pixel text-kanca-ember transition group-open:rotate-45">+</span>
      </summary>
      <p class="mt-3 border-t border-line pt-3 text-[13px] leading-relaxed text-muted">${item.answer}</p>
      <span class="mt-3 inline-block rounded border border-line bg-sub px-2 py-0.5 font-pixel text-[10px] text-muted">${item.category.toUpperCase()}</span>
    </details>`;
}

// Menampilkan chip + daftar pertanyaan sesuai kategori & kata kunci
function renderFaq() {
  renderFaqChips();

  const visibleItems = FAQ.filter(function (item) {
    const matchesCategory = selectedCategory === 'Semua' || item.category === selectedCategory;
    const matchesSearch = (item.question + ' ' + item.answer).toLowerCase().includes(searchText);
    return matchesCategory && matchesSearch;
  });

  if (visibleItems.length === 0) {
    select('#faq-list').innerHTML = '<div class="pxl-card p-8 text-center text-sm text-muted">Pertanyaan tidak ditemukan. Coba kata kunci lain atau hubungi kami lewat WhatsApp.</div>';
    return;
  }

  let html = '';
  visibleItems.forEach(function (item) {
    html += buildFaqItem(item);
  });
  select('#faq-list').innerHTML = html;
}


// ---------- Mulai ----------
select('#faq-q').addEventListener('input', function (event) {
  searchText = event.target.value.trim().toLowerCase();
  renderFaq();
});
renderFaq();
