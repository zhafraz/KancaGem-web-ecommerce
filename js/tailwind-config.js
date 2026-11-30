// Tampilan terang dominan putih. Palet: Navy #011638, Royal #0D21A1, Putih keabuan #EFF0F2, Emas #EEC643, Hitam #141414.
// Header & footer memakai zona navy (class "blue-zone"); kotak promo memakai zona royal (class "royal-zone").
// Semua warna memakai CSS variable (lihat css/custom.css, blok "PALET") supaya seluruh tema
const cv = (n) => `rgb(var(--${n}) / <alpha-value>)`;

tailwind.config = {
  theme: {
    extend: {
      colors: {
        bg: cv('bg'),
        surface: cv('surface'),
        sub: cv('sub'),
        line: cv('line'),
        ink: cv('ink'),
        muted: cv('muted'),
        mint: cv('mint'),
        navy: cv('navy'),                   // Navy #011638: teks gelap di atas emas
        honeydew: cv('honeydew'),
        royal: cv('royal'),                 // Royal Blue #0D21A1
        'royal-deep': cv('royal-deep'),     // Royal Blue: latar untuk teks putih
        kanca: {
          coral: cv('coral'),               // Emas #EEC643: tombol sekunder / pilihan aktif
          lime: cv('lime'),                 // Emas #EEC643: tombol utama
          ember: cv('ember'),               // teks aksen hangat (emas pekat di zona terang, emas di zona navy/royal)
          teal: cv('teal'),                 // teks/garis aksen (royal di zona terang, emas di zona navy/royal)
          paprika: cv('paprika-deep'),      // Royal: stiker & badge (teks putih)
          green: cv('green'),               // status berhasil
          red: cv('red'),                   // status gagal / error
        },
      },
      fontFamily: {
        sans: ['"Space Grotesk"', 'system-ui', 'sans-serif'],            // penjelasan: paragraf, deskripsi, FAQ
        pixel: ['"Pixelify Sans"', 'monospace'],                    // utama: judul, label, tombol, badge
        mono: ['"Space Mono"', 'ui-monospace', 'monospace'],        // pengisi: harga, angka, ID, kode, isian
      },
    },
  },
};