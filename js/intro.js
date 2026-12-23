// Opening dialog, skip and replay.

(() => {
  const intro = document.getElementById('opening'),
    root = document.documentElement,
    motion = window.portfolioMotion;
  let exitTimer, endTimer;
  function end() {
    clearTimeout(exitTimer);
    clearTimeout(endTimer);
    root.classList.remove('opening');
    intro.classList.remove('leaving');
    if (intro.hasAttribute('open')) {
      if (intro.close) intro.close();
      else intro.removeAttribute('open');
      document.dispatchEvent(new Event('introend'));
    }
  }
  function play() {
    if (motion.matches || intro.hasAttribute('open')) return;
    const compact = matchMedia('(max-width:760px), (hover:none) and (pointer:coarse)').matches;
    intro.classList.toggle('compact', compact);
    root.classList.add('opening');
    document.dispatchEvent(new Event('introstart'));
    try {
      intro.showModal();
    } catch {
      intro.setAttribute('open', '');
    }
    exitTimer = setTimeout(() => {
      root.classList.remove('opening');
      intro.classList.add('leaving');
    }, compact ? 560 : 1620);
    endTimer = setTimeout(end, compact ? 800 : 2290);
  }
  intro.querySelector('button').onclick = end;
  intro.oncancel = end;
  motion.addEventListener('change', end);
  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('again').onclick = () => {
      window.scrollTo({ top: 0, behavior: 'instant' });
      play();
    };
  });

  if (['', '#top', '#home', '#about', '#introHero', '#play'].includes(location.hash)) {
    document.addEventListener('DOMContentLoaded', () => {
      function ready() {
        if (document.hidden) {
          document.addEventListener('visibilitychange', ready, { once: true });
          return;
        }
        if (!motion.matches && scrollY < 90) play();
      }
      ready();
    });
  }
})();
