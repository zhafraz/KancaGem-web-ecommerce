// Pusat Bantuan: daftar FAQ (edit array FAQ untuk menambah/mengubah pertanyaan)
const FAQ = [
  { c: 'Pembayaran', q: 'Sudah bayar QRIS tapi status masih "menunggu". Bagaimana?', a: 'Tunggu 1–5 menit, lalu tekan <b>Cek Status Pembayaran</b> di halaman invoice. Pastikan nominal yang kamu bayar sama dengan total di invoice. Kalau saldo sudah terpotong tapi status belum berubah lebih dari 15 menit, kirim bukti bayar dan kode pesanan (KG-…) ke WhatsApp.' },
  { c: 'Pembayaran', q: 'QRIS kedaluwarsa sebelum sempat dibayar.', a: 'Pesanan yang belum dibayar kedaluwarsa otomatis dalam <b>15 menit</b>. Buat pesanan baru dan jangan membayar QR lama. Voucher yang sempat dipakai akan dikembalikan otomatis.' },
  { c: 'Pembayaran', q: 'Nominal yang saya bayar salah (kurang atau lebih).', a: 'Aplikasi pembayaran biasanya menolak QRIS dengan nominal yang berbeda dari tagihan. Kalau dana sudah terpotong, kirim bukti bayar dan kode pesanan ke WhatsApp agar dicek.' },
  { c: 'Pembayaran', q: 'Metode pembayaran apa saja yang bisa dipakai?', a: 'QRIS dari e-wallet atau m-banking apa saja: DANA, GoPay, OVO, ShopeePay, dan aplikasi bank. Biaya admin (kalau ada) tampil di ringkasan sebelum kamu bayar.' },
  { c: 'Pembayaran', q: 'Bisakah pesanan dibatalkan atau minta refund?', a: 'Belum dibayar: biarkan saja, pesanan kedaluwarsa sendiri. Sudah dibayar dan item sudah masuk: tidak bisa dibatalkan. Kalau pesanan gagal diproses, dana kembali ke saldo.' },
  { c: 'ID & Akun', q: 'Saya salah memasukkan ID. Item masuk ke akun lain!', a: 'Item selalu dikirim ke ID yang kamu isi, dan item yang sudah masuk tidak bisa ditarik kembali. Cek ID, Zone/Server, dan nickname sebelum membayar. Kalau terlanjur salah, hubungi WhatsApp secepatnya, tapi pengembalian tidak dijamin.' },
  { c: 'ID & Akun', q: 'Di mana saya melihat User ID dan Zone ID?', a: 'Umumnya di menu profil dalam game. <b>Mobile Legends:</b> ID dan Zone ditulis seperti 123456789 (1234). <b>Free Fire:</b> ID ada di profil. <b>Genshin Impact:</b> UID tampil di pojok kanan bawah layar, lalu pilih server yang sesuai. <b>Valorant:</b> Riot ID berformat Nama#TAG. Letak menu bisa berubah mengikuti versi game.' },
  { c: 'ID & Akun', q: 'ID tidak ditemukan atau nickname tidak muncul.', a: 'Periksa angka yang tertukar, spasi di awal atau akhir, dan Zone/Server. Pastikan juga region akunmu sesuai halaman game yang dipilih, misalnya Mobile Legends Indonesia berbeda dengan Malaysia.' },
  { c: 'ID & Akun', q: 'Apakah saya harus memberikan password atau login?', a: 'Tidak. Top up hanya butuh ID tujuan. Kami tidak pernah meminta password, kode OTP, atau kode verifikasi.' },
  { c: 'ID & Akun', q: 'Bisa top up untuk akun di region atau server lain?', a: 'Tidak. Setiap produk hanya berlaku untuk region dan server yang tertulis di halaman game. Pilih halaman yang sama dengan region akunmu.' },
  { c: 'Pengiriman', q: 'Berapa lama item masuk setelah bayar?', a: 'Pengiriman otomatis 24 jam tanpa menunggu admin. Biasanya item masuk dalam hitungan detik sampai beberapa menit setelah pembayaran berhasil.' },
  { c: 'Pengiriman', q: 'Status sukses tapi diamond belum muncul di game.', a: 'Keluar dari game lalu masuk lagi, tunggu beberapa menit, dan cek riwayat transaksi atau inbox di dalam game. Beberapa game baru menampilkan item setelah login ulang. Kalau lebih dari 30 menit belum masuk, kirim kode pesanan ke WhatsApp.' },
  { c: 'Pengiriman', q: 'Pesanan gagal, apa yang terjadi dengan uang saya?', a: 'Dana kembali ke saldo. Penyebab umum: ID tidak valid, server game sedang maintenance, atau gangguan dari penyedia. Kamu bisa mencoba memesan lagi setelah beberapa saat.' },
  { c: 'Pengiriman', q: 'Game sedang maintenance, apakah pesanan saya hilang?', a: 'Tidak hilang. Selama server game maintenance, pengiriman bisa tertunda atau gagal. Cek status di halaman Cek Pesanan, dan bila gagal dana kembali ke saldo.' },
  { c: 'Pengiriman', q: 'Apakah ada bonus top up pertama (double diamond)?', a: 'Beberapa game punya bonus pembelian pertama dari publisher yang berlaku per nominal. Bonus ditentukan publisher dan tampil pada nominal di halaman top up, bukan dari toko.' },
  { c: 'Promo & Koin', q: 'Kode promo tidak bisa dipakai.', a: 'Cek penulisan kode, game yang berlaku (misalnya <b>VALORANTVP</b> hanya untuk Valorant), serta masa berlakunya. Satu pesanan hanya bisa memakai satu voucher.' },
  { c: 'Promo & Koin', q: 'Kapan KancaKoin masuk dan bagaimana cara menukarnya?', a: 'Koin dihitung 1 koin per Rp 900 total bayar, hanya setelah pembayaran berhasil dan sekali per pesanan. Tukar di halaman <a class="underline" href="promo.html#kancakoin">Promo</a>: 100 koin jadi voucher Rp 2.000, berlaku 30 hari untuk top up game.' },
  { c: 'Keamanan', q: 'Apakah aman top up di sini?', a: 'Kami hanya meminta ID tujuan, tidak pernah password, OTP, atau kode verifikasi. Waspadai akun yang mengaku admin lalu meminta sandi atau uang di luar halaman bayar.' },
  { c: 'Keamanan', q: 'Bagaimana cara mengecek status pesanan?', a: 'Buka <a class="underline" href="invoice.html">Cek Pesanan</a> dan masukkan kode yang diawali KG- dari halaman bayar.' },
];

(() => {
  let cat = 'Semua', q = '';
  const cats = ['Semua', ...new Set(FAQ.map((f) => f.c))];
  const draw = () => {
    $('#faq-chips').innerHTML = cats.map((c) => `<button data-c="${c}" class="${c === cat ? 'chip-on' : 'bg-surface hover:bg-sub'} shrink-0 rounded-lg border border-line px-4 py-1.5 text-[13px] font-semibold">${c}</button>`).join('');
    $$('#faq-chips [data-c]').forEach((b) => b.addEventListener('click', () => { cat = b.dataset.c; draw(); }));
    const list = FAQ.filter((f) => (cat === 'Semua' || f.c === cat) && (f.q + ' ' + f.a).toLowerCase().includes(q));
    $('#faq-list').innerHTML = list.length ? list.map((f) => `
      <details class="pxl-card group p-4">
        <summary class="flex cursor-pointer list-none items-start justify-between gap-3 text-[14px] font-bold">
          <span>${f.q}</span><span class="font-pixel text-kanca-ember transition group-open:rotate-45">+</span>
        </summary>
        <p class="mt-3 border-t border-line pt-3 text-[13px] leading-relaxed text-muted">${f.a}</p>
        <span class="mt-3 inline-block rounded border border-line bg-sub px-2 py-0.5 font-pixel text-[10px] text-muted">${f.c.toUpperCase()}</span>
      </details>`).join('') : '<div class="pxl-card p-8 text-center text-sm text-muted">Pertanyaan tidak ditemukan. Coba kata kunci lain atau hubungi kami lewat WhatsApp.</div>';
  };
  $('#faq-q').addEventListener('input', (e) => { q = e.target.value.trim().toLowerCase(); draw(); });
  draw();
})();