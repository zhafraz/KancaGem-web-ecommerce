// --- DOM ---
function select(selector, parent) {
  if (parent === undefined) {
    parent = document;
  }
  return parent.querySelector(selector);
}

function selectAll(selector, parent) {
  if (parent === undefined) {
    parent = document;
  }
  return Array.from(parent.querySelectorAll(selector));
}

// --- Keamanan HTML ---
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

// --- Storage ---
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

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    return false;
  }
}

// --- Format ---
function formatNumber(number) {
  return Number(number).toLocaleString('id-ID');
}

function rupiah(number) {
  return 'Rp ' + formatNumber(number);
}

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

// --- Utilitas ---
function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (error) {
    return false;
  }
}

function hashText(text) {
  let hash = 2166136261;
  for (const character of text) {
    hash = hash ^ character.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}
