// Skill filters, descriptions, keyboard access and orbit.
(() => {
  const reduce = window.portfolioMotion;

  const tiles = [...document.querySelectorAll('.techs button')],
    choices = [...document.querySelectorAll('.filters button')],
    panel = document.querySelector('.insight');
  tiles.forEach((tile) => {
    let wait;
    tile.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') wait = setTimeout(() => showSkill(tile), 180);
    });
    tile.addEventListener('pointerleave', () => clearTimeout(wait));
    tile.addEventListener('focus', () => {
      if (tile.matches(':focus-visible')) showSkill(tile);
    });
  });
  function showSkill(tile) {
    tiles.forEach((t) => t.setAttribute('aria-pressed', String(t === tile)));
    panel.querySelector('strong').textContent = tile.dataset.name;
    panel.querySelector('p').textContent = tile.dataset.note;
    panel.style.borderColor = getComputedStyle(tile).getPropertyValue('--tint').trim();
    if (!reduce.matches)
      panel.animate(
        [
          { opacity: 0.35, transform: 'translateY(6px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 270 },
      );
  }
  tiles.forEach(
    (t) =>
      (t.onclick = () => {
        showSkill(t);
        if (
          panel.getBoundingClientRect().top < 85 ||
          panel.getBoundingClientRect().bottom > innerHeight
        )
          panel.scrollIntoView({
            block: 'nearest',
            behavior: reduce.matches ? 'instant' : 'smooth',
          });
      }),
  );
  choices.forEach(
    (c) =>
      (c.onclick = () => {
        choices.forEach((q) => q.setAttribute('aria-pressed', String(q === c)));
        const filter = c.textContent;
        tiles.forEach(
          (t) =>
            (t.hidden =
              filter === 'MERN'
                ? !t.closest('#learning')
                : filter !== 'All' && t.dataset.cat !== filter),
        );
        document.getElementById('learning').hidden = !document.querySelector(
          '#learning button:not([hidden])',
        );
        document.querySelector('.bank>.techs').hidden = filter === 'MERN';
        showSkill(tiles.find((t) => !t.hidden));
      }),
  );
  showSkill(tiles[0]);

  const wheel = document.getElementById('wheel'),
    freeze = document.getElementById('freeze'),
    bank = document.querySelector('.bank');
  let paused = false,
    hovered = false,
    visible = false;
  const dots = tiles.map((tile) => {
    const dot = document.createElement('button');
    dot.className = 'satellite';
    dot.title = tile.dataset.name + (tile.closest('#learning') ? ' (learning)' : '');
    dot.setAttribute('aria-label', dot.title);
    dot.style.setProperty('--color', getComputedStyle(tile).getPropertyValue('--tint').trim());
    dot.dataset.symbol = tile.dataset.key;
    dot.append(tile.querySelector('img').cloneNode());
    wheel.append(dot);
    dot.onclick = () => {
      showSkill(tile);
      sync();
      start();
      if (innerWidth <= 880)
        panel.scrollIntoView({ block: 'nearest', behavior: reduce.matches ? 'instant' : 'smooth' });
    };
    tile.addEventListener('click', sync);
    return dot;
  });
  function layout() {
    const shown = dots.filter((d) => !d.hidden),
      count = shown.length > 14 ? 7 : shown.length > 8 ? 5 : 0;
    shown.forEach((dot, i) => {
      const inside = i < count,
        n = inside ? count : shown.length - count,
        k = inside ? i : i - count;
      const radius = ((inside ? 25 : 42) / 12.6) * 100;
      dot.style.setProperty('--angle', (360 * k) / n + 'deg');
      dot.style.setProperty('--radius', -radius + '%');
      dot.style.setProperty('--turn', inside ? '360deg' : '-360deg');
      dot.style.setProperty('--period', inside ? '56.55s' : '91.11s');
      dot.style.setProperty('--baseX', Math.sin((k * 2 * Math.PI) / n) * radius + '%');
      dot.style.setProperty('--baseY', -Math.cos((k * 2 * Math.PI) / n) * radius + '%');
    });
  }
  function sync() {
    dots.forEach((dot, i) => {
      dot.hidden = tiles[i].hidden;
      dot.setAttribute('aria-pressed', tiles[i].getAttribute('aria-pressed'));
    });
    layout();
  }
  choices.forEach((btn) => btn.addEventListener('click', sync));
  let keyboardMode = false;
  document.addEventListener(
    'keydown',
    () => {
      keyboardMode = true;
    },
    true,
  );
  document.addEventListener(
    'pointerdown',
    () => {
      keyboardMode = false;
      start();
    },
    { capture: true, passive: true },
  );
  function start() {
    wheel.classList.toggle(
      'orbit-running',
      !paused &&
        !hovered &&
        visible &&
        !document.hidden &&
        !reduce.matches &&
        !(keyboardMode && wheel.contains(document.activeElement)),
    );
  }
  wheel.addEventListener('focusin', start);
  wheel.addEventListener('focusout', () => requestAnimationFrame(start));
  document.addEventListener('visibilitychange', start);
  window.addEventListener('pageshow', start);
  freeze.onclick = () => {
    paused = !paused;
    freeze.textContent = paused ? '▶  Resume orbit' : 'Ⅱ  Pause orbit';
    freeze.setAttribute('aria-pressed', String(paused));
    start();
  };
  wheel.onpointerenter = (e) => {
    if (e.pointerType === 'mouse') hovered = true;
  };
  wheel.onpointerleave = () => {
    hovered = false;
    start();
  };
  reduce.addEventListener('change', start);
  new IntersectionObserver((events) => {
    visible = events[0].isIntersecting;
    start();
  }).observe(wheel);
  function arrange() {
    const first = innerWidth <= 880;
    if (first && bank.firstElementChild !== panel) bank.prepend(panel);
    if (!first && bank.lastElementChild !== panel) bank.append(panel);
  }
  arrange();
  const bankLayout = matchMedia('(max-width:880px)');
  if (bankLayout.addEventListener) bankLayout.addEventListener('change', arrange);
  else bankLayout.addListener(arrange);
  sync();
})();
