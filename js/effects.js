// --- Latar bergerak ---
function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

function coinSvg(className, style) {
  return '<svg class="' + className + '" style="' + style + '" viewBox="0 0 10 10" shape-rendering="crispEdges" aria-hidden="true">'
    + '<path fill="#B78F12" d="M3 0h4v1H3zM2 1h6v1H2zM1 2h8v1H1zM0 3h10v4H0zM1 7h8v1H1zM2 8h6v1H2zM3 9h4v1H3z"/>'
    + '<path fill="#EEC643" d="M3 1h4v1H3zM2 2h6v1H2zM1 3h8v4H1zM2 7h6v1H2zM3 8h4v1H3z"/>'
    + '<path fill="#FFF3C4" d="M3 2h2v1H3zM2 3h1v2H2z"/>'
    + '<path fill="#B78F12" d="M4 3h2v4H4z"/></svg>';
}

function floatingStyle() {
  const left = randomBetween(2, 96).toFixed(1);
  const sway = Math.round(randomBetween(-50, 50));
  const duration = randomBetween(12, 26).toFixed(0);
  const delay = randomBetween(0, 26).toFixed(0);
  return 'left:' + left + '%;--sway:' + sway + 'px;--dur:' + duration + 's;--dl:-' + delay + 's';
}

function startBackground() {
  if (prefersReducedMotion()) {
    return;
  }

  const colors = ['#0D21A1', '#EEC643', '#011638', '#4B63DE'];
  const isPhone = window.innerWidth < 640;

  let stars = '';
  for (let i = 0; i < 28; i++) {
    const color = colors[Math.floor(randomBetween(0, 4))];
    stars += '<i style="left:' + randomBetween(0, 100).toFixed(1) + '%;top:' + randomBetween(0, 100).toFixed(1) + '%;'
      + 'background:' + color + ';animation-delay:' + randomBetween(0, 3).toFixed(1) + 's;'
      + 'animation-duration:' + randomBetween(1.6, 3.6).toFixed(1) + 's"></i>';
  }

  const diamondShape = function (color) {
    return '<path fill="' + color + '" d="M3 0h2v1H3zM2 1h4v1H2zM1 2h6v1H1zM2 3h4v1H2zM3 4h2v1H3zM3 5h2v1H3z"/>';
  };
  const plusShape = function (color) {
    return '<path fill="' + color + '" d="M3 0h2v3H3zM0 3h8v2H0zM3 5h2v3H3z"/>';
  };

  let floaters = '';
  const floaterCount = isPhone ? 8 : 16;
  for (let i = 0; i < floaterCount; i++) {
    const size = Math.round(randomBetween(14, 24));
    const color = colors[i % 4];
    let className = '';
    let shape = diamondShape(color);
    if (i % 2 === 1) {
      className = 'plus-fx';
      shape = plusShape(color);
    }
    floaters += '<svg class="' + className + '" viewBox="0 0 8 8" shape-rendering="crispEdges"'
      + ' width="' + size + '" height="' + size + '" style="' + floatingStyle() + '">' + shape + '</svg>';
  }

  let coins = '';
  const coinCount = isPhone ? 5 : 10;
  for (let i = 0; i < coinCount; i++) {
    const size = Math.round(randomBetween(18, 28));
    const style = floatingStyle() + ';--flip:' + randomBetween(1.1, 2).toFixed(1) + 's;width:' + size + 'px;height:' + size + 'px';
    coins += coinSvg('coin-fx', style);
  }

  const background = document.createElement('div');
  background.className = 'bg-fx';
  background.setAttribute('aria-hidden', 'true');
  background.innerHTML = stars + floaters + coins;
  document.body.prepend(background);
}

// --- Init ---
document.addEventListener('DOMContentLoaded', function () {
  startBackground();
});
