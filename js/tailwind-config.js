// Terapkan tema sebelum render supaya tidak berkedip (flash)
try {
  if (localStorage.getItem('kg-theme') === 'dark') document.documentElement.classList.add('dark');
} catch (e) {}

// Warna semantik memakai CSS variable (lihat css/custom.css) agar Light/Dark otomatis
const cv = (n) => `rgb(var(--${n}) / <alpha-value>)`;

tailwind.config = {
  darkMode: 'class',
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
        kanca: {
          yellow: '#F7B314',
          orange: '#E8820C',
          blue: '#2563EB',
          green: '#0E9F6E',
          red: '#EF3E5C',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        pixel: ['Silkscreen', 'monospace'],
      },
    },
  },
};
