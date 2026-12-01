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
