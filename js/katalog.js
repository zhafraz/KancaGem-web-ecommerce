// --- State Katalog ---
const catalogState = {
  category: 'Semua',
  query: '',
};

const HOME_LIMIT = 12;

const GAME_GRID_CLASS = 'grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6';
const TOP_GRID_CLASS = 'grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7';

// --- Kartu Game ---
function buildGameCard(game, isTopGame) {
  let topBadge = '';
  if (isTopGame) {
    topBadge = '<span class="absolute right-1 top-1 z-10 rounded bg-kanca-paprika px-1.5 py-0.5 font-pixel text-[10px] text-white">TOP</span>';
  }

  return `
    <a href="topup.html?game=${game.slug}" class="pxl-card block p-2 hover:-translate-y-0.5">
      <div class="ph relative aspect-square overflow-hidden rounded-lg">
        ${coverImg(game)}
        ${topBadge}
        <span class="ph-label">[${game.code}]</span>
      </div>
      <p class="mt-2 truncate text-xs font-semibold">${game.name}</p>
      <p class="truncate text-[11px] text-muted">${game.dev}</p>
    </a>`;
}

function buildGameCards(games, isTopGame) {
  return games.map(function (game) {
    return buildGameCard(game, isTopGame);
  }).join('');
}

// --- Tampilan Katalog ---
function buildSearchResultsHtml(rawQuery) {
  const query = rawQuery.trim().toLowerCase();

  const results = GAMES.filter(function (game) {
    const searchableText = (game.name + ' ' + game.dev + ' ' + game.code).toLowerCase();
    return searchableText.includes(query);
  });

  let html = '<h2 class="mb-4 font-pixel text-base">HASIL "' + rawQuery.trim().toUpperCase() + '" '
    + '<span class="text-xs text-muted">' + results.length + ' game</span></h2>';

  if (results.length > 0) {
    html += '<div class="' + GAME_GRID_CLASS + '">' + buildGameCards(results, false) + '</div>';
  } else {
    html += '<div class="pxl-card p-10 text-center text-sm text-muted">Game tidak ditemukan. Coba kata kunci lain.</div>';
  }
  return html;
}

function buildAllCategoriesHtml() {
  const showEverything = document.body.hasAttribute('data-full-catalog');
  const topGames = GAMES.filter(function (game) {
    return game.top;
  });

  let html = `
    <section>
      <div class="sec-head mb-5">
        <span class="sec-title"><span class="rounded bg-royal-deep px-1.5 py-1 text-[9px] text-white">P1</span>${ICON.gamepad}SELECT PLAYER</span>
        <i class="sec-line"></i>
        
      </div>
      <div class="${TOP_GRID_CLASS}">${buildGameCards(topGames, true)}</div>
    </section>`;

  CATEGORIES.forEach(function (category) {
    const gamesInCategory = GAMES.filter(function (game) {
      return game.cat === category;
    });

    let visibleGames = gamesInCategory.slice(0, HOME_LIMIT);
    if (showEverything) {
      visibleGames = gamesInCategory;
    }

    let countHtml = '<span class="text-xs font-bold text-kanca-ember">' + ' </span>';
    if (visibleGames.length < gamesInCategory.length) {
      countHtml = '<button data-cat="' + category + '" class="text-xs font-bold text-kanca-ember hover:underline">Semua ' + gamesInCategory.length + ' game</button>';
    }

    html += `
      <section class="mt-10">
        <div class="sec-head mb-4">
          <span class="sec-title text-[11px]">${category.toUpperCase()}</span>
          <i class="sec-line"></i>
          ${countHtml}
        </div>
        <div class="${GAME_GRID_CLASS}">${buildGameCards(visibleGames, false)}</div>
      </section>`;
  });

  return html;
}

function buildSingleCategoryHtml(category) {
  const games = GAMES.filter(function (game) {
    return game.cat === category;
  });

  return '<h2 class="mb-4 font-pixel text-base">' + category.toUpperCase()
    + ' <span class="text-xs text-muted">' + games.length + ' game</span></h2>'
    + '<div class="' + GAME_GRID_CLASS + '">' + buildGameCards(games, false) + '</div>';
}


// --- Render Katalog & Filter ---
function renderCatalog() {
  const container = select('#catalog');
  if (container === null) {
    return;
  }

  let html = '';
  if (catalogState.query.trim() !== '') {
    html = buildSearchResultsHtml(catalogState.query);
  } else if (catalogState.category === 'Semua') {
    html = buildAllCategoriesHtml();
  } else {
    html = buildSingleCategoryHtml(catalogState.category);
  }
  container.innerHTML = html;

  selectAll('[data-cat]', container).forEach(function (button) {
    button.addEventListener('click', function () {
      setCategory(button.dataset.cat, true);
    });
  });
}

function renderCategoryChips() {
  const container = select('#chips');
  if (container === null) {
    return;
  }

  const chipBase = 'shrink-0 rounded border-2 border-line px-4 py-2 text-[14px] font-bold shadow-pixel';
  const categories = ['Semua'].concat(CATEGORIES);

  let html = '';
  categories.forEach(function (category) {
    let stateClass = 'bg-surface hover:bg-sub';
    if (catalogState.category === category && catalogState.query === '') {
      stateClass = 'chip-on';
    }
    html += '<button data-chip="' + category + '" class="' + stateClass + ' ' + chipBase + '">' + category + '</button>';
  });
  container.innerHTML = html;

  selectAll('[data-chip]', container).forEach(function (button) {
    button.addEventListener('click', function () {
      setCategory(button.dataset.chip, false);
    });
  });
}

function setCategory(category, scrollToChips) {
  catalogState.category = category;
  catalogState.query = '';
  selectAll('[data-search]').forEach(function (input) {
    input.value = '';
  });

  renderCategoryChips();
  renderCatalog();

  const chips = select('#chips');
  if (scrollToChips && chips !== null) {
    chips.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

// --- Pencarian ---
function startSearch() {
  selectAll('[data-search]').forEach(function (input) {
    input.addEventListener('input', function () {
      catalogState.query = input.value;
      selectAll('[data-search]').forEach(function (otherInput) {
        if (otherInput !== input) {
          otherInput.value = input.value;
        }
      });
      renderCategoryChips();
      renderCatalog();
    });

    input.addEventListener('keydown', function (event) {
      if (event.key !== 'Enter') {
        return;
      }
      const chips = select('#chips');
      if (select('#catalog') !== null) {
        if (chips !== null) {
          chips.scrollIntoView({ behavior: 'smooth' });
        }
      } else {
        location.href = 'index.html?q=' + encodeURIComponent(input.value.trim());
      }
    });
  });

  const queryFromUrl = new URLSearchParams(location.search).get('q');
  if (queryFromUrl && select('#catalog') !== null) {
    catalogState.query = queryFromUrl;
    selectAll('[data-search]').forEach(function (input) {
      input.value = queryFromUrl;
    });
  }
}

// --- Slide Hero ---
function startHeroSlides() {
  const slideBox = select('#hero-slide');
  if (slideBox === null) {
    return;
  }
  let currentSlide = 0;

  function drawSlide() {
    const slide = HERO_SLIDES[currentSlide];

    if (slide.image) {
      slideBox.className = 'relative mt-4 overflow-hidden rounded-xl border-4 border-kanca-teal bg-sub';
      slideBox.innerHTML = `
        <a href="${slide.href}" class="block">
          <img src="${slide.image}" alt="${slide.alt || 'Banner Promo KancaGem'}" class="block h-auto w-full" />
        </a>
        <p class="kg-blink pointer-events-none absolute left-3 top-2.5 z-10 rounded bg-surface/90 px-2 py-0.5 font-ps text-[10px] text-kanca-teal shadow-pixel">PRESS START</p>
        <span class="kg-blink pointer-events-none absolute bottom-2.5 right-3 z-10 rounded bg-surface/90 px-2 py-0.5 font-ps text-[9px] text-kanca-teal shadow-pixel">${currentSlide + 1}P ▸ READY</span>`;
    } else {
      slideBox.className = 'crt relative mt-4 flex min-h-[220px] items-center gap-4 rounded-xl border-4 border-kanca-teal bg-sub p-5 pb-10';
      slideBox.innerHTML = `
        <div class="flex-1">
          <p class="kg-blink font-ps text-[11px] text-kanca-teal">PRESS START</p>
          <p class="mt-2 font-ps text-[9px] text-kanca-ember">${slide.tag}</p>
          <h2 class="mt-3 text-2xl font-extrabold leading-tight sm:text-3xl">${slide.title}</h2>
          <a href="${slide.href}" class="btn-pixel coin-btn mt-5 inline-flex items-center gap-2 rounded-md bg-kanca-lime px-4 py-2 font-pixel text-[11px] font-bold text-navy">INSERT COIN ▶</a>
        </div>
        <span class="kg-blink absolute bottom-3 right-4 font-ps text-[9px] text-kanca-teal">${currentSlide + 1}P ▸ READY</span>`;
    }

    selectAll('[data-dot]').forEach(function (dot, index) {
      dot.classList.toggle('bg-kanca-teal', index === currentSlide);
      dot.classList.toggle('bg-line', index !== currentSlide);
    });
    selectAll('[data-player]').forEach(function (button, index) {
      button.classList.toggle('chip-on', index === currentSlide);
    });
  }

  function goToSlide(index) {
    currentSlide = index;
    drawSlide();
  }

  selectAll('[data-player]').forEach(function (button, index) {
    button.addEventListener('click', function () {
      goToSlide(index);
    });
  });

  goToSlide(0);

  if (!prefersReducedMotion()) {
    setInterval(function () {
      if (!document.hidden) {
        goToSlide((currentSlide + 1) % HERO_SLIDES.length);
      }
    }, 5500);
  }
}

// --- Bagian Beranda ---
function startHomeSections() {
  const gameCount = select('[data-stat="games"]');
  if (gameCount !== null) {
    gameCount.textContent = GAMES.length + ' Game';
  }
  const cheapestPrice = select('[data-stat="min-price"]');
  if (cheapestPrice !== null) {
    const prices = GAMES.map(function (game) {
      return game.price;
    });
    cheapestPrice.textContent = rupiah(Math.min.apply(null, prices));
  }

  const recentList = select('#recent-list');
  if (recentList !== null) {
    let html = '';
    RECENT_ORDERS.forEach(function (order, index) {
      html += `
        <li class="hs-row grid flex-1 grid-cols-[44px_1fr_auto] items-center gap-3 border-b-2 border-dashed border-line py-3.5 last:border-0">
          <span class="font-ps text-[12px] text-kanca-ember">0${index + 1}</span>
          <span>
            <b class="block text-[14px] text-kanca-teal">${order.item}</b>
            <span class="block text-[13px] text-muted">${order.game}</span>
          </span>
          <span class="text-[13px] text-muted">${order.time}</span>
        </li>`;
    });
    recentList.innerHTML = html;
  }

  const trackForm = select('#track-form');
  if (trackForm !== null) {
    trackForm.addEventListener('submit', function (event) {
      event.preventDefault();
      const code = select('#track-input').value.trim().replace(/^#/, '');
      if (code !== '') {
        location.href = 'invoice.html?id=' + encodeURIComponent(code);
      }
    });
  }
}

// --- Init ---
document.addEventListener('DOMContentLoaded', function () {
  startSearch();
  renderCategoryChips();
  renderCatalog();
  startHeroSlides();
  startHomeSections();
});
