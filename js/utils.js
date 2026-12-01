// ============================================================
// utils.js - fungsi pembantu kecil yang dipakai di SEMUA halaman
// Dimuat paling awal, jadi semua file JS lain boleh memakainya.
// ============================================================


// ---------- Mengambil elemen dari halaman ----------

// Ambil SATU elemen pertama yang cocok dengan selector CSS.
// Contoh: select('#timer') atau select('.tombol', kotak)
// Hasilnya null kalau elemen tidak ada.
function select(selector, parent) {
  if (parent === undefined) {
    parent = document;
  }
  return parent.querySelector(selector);
}

// Ambil SEMUA elemen yang cocok, hasilnya berupa array biasa
// sehingga bisa langsung dipakai dengan .forEach() atau .map().
function selectAll(selector, parent) {
  if (parent === undefined) {
    parent = document;
  }
  return Array.from(parent.querySelectorAll(selector));
}


// ---------- Keamanan teks ----------

// Mengubah karakter khusus HTML (< > & " ') jadi aman ditampilkan.
// WAJIB dipakai untuk teks yang berasal dari pengguna / localStorage
// sebelum dimasukkan ke innerHTML.
function escapeHtml(text) {
  const replacements = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  };
  return String(text).replace(/[&<>"']/g, function (character) {
    return replacements[character];
  });
}


// ---------- localStorage (penyimpanan di browser) ----------

// Baca data dari localStorage. Kalau kosong atau rusak, kembalikan "fallback".
function readStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    if (saved === null) {
      return fallback;
    }
    const value = JSON.parse(saved);
    if (value === null) {
      return fallback;
    }
    return value;
  } catch (error) {
    return fallback;
  }
}

// Simpan data ke localStorage. Mengembalikan true kalau berhasil.
function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    return false; // contoh: mode privat atau penyimpanan penuh
  }
}


// ---------- Format tampilan ----------

// 1500000 -> "1.500.000" (pemisah ribuan gaya Indonesia)
function formatNumber(number) {
  return Number(number).toLocaleString('id-ID');
}

// 22500 -> "Rp 22.500"
function rupiah(number) {
  return 'Rp ' + formatNumber(number);
}

// Ubah waktu (milidetik) jadi teks tanggal.
//   formatDate(waktu)           -> "30 Nov 2026"
//   formatDate(waktu, 'short')  -> "30 Nov"
//   formatDate(waktu, 'full')   -> "30 Nov 2026, 14.28"
function formatDate(timestamp, style) {
  const date = new Date(timestamp);

  if (style === 'short') {
    return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
  }
  if (style === 'full') {
    return date.toLocaleString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

// Apakah pengguna meminta animasi dikurangi? (pengaturan aksesibilitas)
function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// Salin teks ke clipboard. Mengembalikan true kalau berhasil.
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (error) {
    return false;
  }
}

// Membuat "sidik jari" angka dari sebuah teks. Teks yang sama selalu
// menghasilkan angka yang sama (dipakai untuk pola QR dan kode referral).
function hashText(text) {
  let hash = 2166136261;
  for (const character of text) {
    hash = hash ^ character.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0; // jadikan angka positif
}
