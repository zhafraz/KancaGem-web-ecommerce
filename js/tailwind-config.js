function warna(namaVariabel) {
  return 'rgb(var(--' + namaVariabel + ') / <alpha-value>)';
}

tailwind.config = {
  theme: {
    extend: {

      // Warna
      colors: {
        bg: warna('bg'),
        surface: warna('surface'),
        sub: warna('sub'),
        line: warna('line'),
        ink: warna('ink'),
        muted: warna('muted'),
        mint: warna('mint'),
        navy: warna('navy'),
        honeydew: warna('honeydew'),
        royal: warna('royal'),
        'royal-deep': warna('royal-deep'),

        kanca: {
          coral: warna('coral'),
          lime: warna('lime'),
          ember: warna('ember'),
          teal: warna('teal'),
          paprika: warna('paprika-deep'),
          green: warna('green'),
          red: warna('red'),
        },
      },

      // Font
      fontFamily: {
        sans: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        pixel: ['"Pixelify Sans"', 'monospace'],
        mono: ['"Space Mono"', 'ui-monospace', 'monospace'],
      },

      // Bayangan pixel
      boxShadow: {
        pixel: '2px 2px 0 rgb(1 22 56 / 0.30)',
        'pixel-lg': '3px 3px 0 rgb(1 22 56 / 0.30)',
        'pixel-strong': '3px 3px 0 rgb(1 22 56 / 0.40)',
        'pixel-ink': '3px 3px 0 rgb(var(--ink))',
      },

      // Lebar halaman
      maxWidth: {
        page: '1320px',
      },
    },
  },
};
