// ============================================================
// tailwind-config.js - pengaturan Tailwind (dimuat setelah script CDN Tailwind)
//
// Di sini kita "mengajari" Tailwind nama-nama baru, supaya di HTML cukup
// menulis kelas pendek seperti  bg-kanca-lime  atau  shadow-pixel.
//
// Palet: Navy #011638, Royal #0D21A1, Putih keabuan #EFF0F2, Emas #EEC643, Hitam #141414.
// Header & footer memakai zona navy (class "blue-zone"),
// kotak promo memakai zona royal (class "royal-zone").
// ============================================================

// Semua warna memakai CSS variable (lihat css/custom.css, bagian "PALET").
// Dengan begitu satu nama warna bisa berbeda isi di tiap zona.
// Hasil fungsi ini contohnya:  rgb(var(--navy) / <alpha-value>)
function warna(namaVariabel) {
  return 'rgb(var(--' + namaVariabel + ') / <alpha-value>)';
}

tailwind.config = {
  theme: {
    extend: {

      // ---------- Warna ----------
      colors: {
        bg: warna('bg'),
        surface: warna('surface'),     // latar kartu
        sub: warna('sub'),             // latar kedua (kolom isian, kotak kecil)
        line: warna('line'),           // garis tepi
        ink: warna('ink'),             // warna teks utama
        muted: warna('muted'),         // teks redup
        mint: warna('mint'),
        navy: warna('navy'),           // Navy: teks gelap di atas emas
        honeydew: warna('honeydew'),
        royal: warna('royal'),         // Royal Blue
        'royal-deep': warna('royal-deep'),

        // Warna aksen KancaGem  ->  dipakai seperti  bg-kanca-lime, text-kanca-teal, dst.
        kanca: {
          coral: warna('coral'),       // emas: tombol sekunder / pilihan aktif
          lime: warna('lime'),         // emas: tombol utama
          ember: warna('ember'),       // teks aksen hangat
          teal: warna('teal'),         // teks/garis aksen (royal di zona terang)
          paprika: warna('paprika-deep'), // royal: stiker & badge bertulisan putih
          green: warna('green'),       // status berhasil
          red: warna('red'),           // status gagal / error
        },
      },

      // ---------- Font ----------
      fontFamily: {
        sans: ['"Space Grotesk"', 'system-ui', 'sans-serif'],      // paragraf, deskripsi, FAQ
        pixel: ['"Pixelify Sans"', 'monospace'],                   // judul, label, tombol
        mono: ['"Space Mono"', 'ui-monospace', 'monospace'],       // harga, angka, kode
      },

      // ---------- Bayangan ala pixel (offset keras, tanpa blur) ----------
      boxShadow: {
        pixel: '2px 2px 0 rgb(1 22 56 / 0.30)',          // tombol & chip kecil
        'pixel-lg': '3px 3px 0 rgb(1 22 56 / 0.30)',     // tombol besar
        'pixel-strong': '3px 3px 0 rgb(1 22 56 / 0.40)', // tombol utama
        'pixel-ink': '3px 3px 0 rgb(var(--ink))',        // kartu yang sedang dipilih
      },

      // ---------- Lebar halaman ----------
      maxWidth: {
        page: '1320px',  // lebar maksimal isi halaman
      },
    },
  },
};
