// Navigation, theme switch, title sizing and section visibility.
(() => {
  const root = document.documentElement,
    theme = document.querySelector('.theme'),
    menu = document.querySelector('.menu'),
    links = document.querySelector('#links');
  function labelTheme() {
    theme.title = 'Switch to ' + (root.dataset.theme === 'dark' ? 'light' : 'dark') + ' mode';
    theme.setAttribute('aria-label', theme.title);
  }
  labelTheme();
  theme.onclick = () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    labelTheme();
    try {
      localStorage.setItem('ar-theme', root.dataset.theme);
    } catch {}
  };
  function toggleMenu(open) {
    links.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
  }
  menu.onclick = () => {
    toggleMenu(!links.classList.contains('open'));
    if (links.classList.contains('open')) links.querySelector('a').focus({ preventScroll: true });
  };
  document.addEventListener('focusin', (e) => {
    if (!e.target.closest('header')) toggleMenu(false);
  });
  document.addEventListener('click', (e) => {
    if (!menu.contains(e.target)) toggleMenu(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && links.classList.contains('open')) {
      toggleMenu(false);
      menu.focus();
    }
  });
  const hero = document.querySelector('#introHero'),
    reduce = window.portfolioMotion;
  const nameTitle = hero.querySelector('h1');
  let previousWidth = 0;
  function sizeName() {
    const line = nameTitle.lastElementChild;
    if (line.scrollWidth > line.clientWidth + 2) nameTitle.classList.add('fallback');
    const ratio = Math.min(1, line.clientWidth / line.scrollWidth);
    for (const part of nameTitle.children) part.style.scale = ratio + ' 1';
  }
  function fitTitle() {
    if (previousWidth === innerWidth) return;
    previousWidth = innerWidth;
    sizeName();
  }
  fitTitle();
  addEventListener('resize', fitTitle);
  const reveal = new IntersectionObserver(
    (items) =>
      items.forEach((item) => {
        if (item.isIntersecting) {
          item.target.classList.add('shown');
          reveal.unobserve(item.target);
        }
      }),
    { threshold: 0.06 },
  );
  document.querySelectorAll('section').forEach((el) => reveal.observe(el));
  const anchors = [...links.querySelectorAll('a')];
  const bar = document.querySelector('header'),
    mobileNav = matchMedia('(max-width: 900px)');
  let lastScroll = scrollY,
    pinned = false,
    unlock;
  const sectionNodes = anchors.map((a) => document.querySelector(a.hash));
  let selectedHash = '',
    scrollFrame = 0,
    layoutDirty = true,
    sectionY = [],
    pageEnd = 0;
  function queueScroll() {
    if (!scrollFrame)
      scrollFrame = requestAnimationFrame(() => {
        scrollFrame = 0;
        update();
      });
  }
  function measureSections() {
    layoutDirty = true;
    queueScroll();
  }
  new ResizeObserver(measureSections).observe(document.body);
  function active() {
    const measure = layoutDirty;
    if (measure) {
      sectionY = sectionNodes.map((el) => el.getBoundingClientRect().top + scrollY);
      pageEnd = document.documentElement.scrollHeight;
      layoutDirty = false;
    }
    let current = sectionNodes[0];
    for (let i = 1; i < sectionY.length; i++)
      if (sectionY[i] < scrollY + 150) current = sectionNodes[i];
    if (innerHeight + scrollY >= pageEnd - 3) current = sectionNodes[sectionNodes.length - 1];
    if (!measure && selectedHash === current.id) return;
    selectedHash = current.id;
    anchors.forEach((a) => {
      const selected = a.hash === '#' + current.id;
      a.classList.toggle('current', selected);
      if (selected) {
        a.setAttribute('aria-current', 'location');
        links.style.setProperty('--marker', a.offsetLeft + 'px');
        links.style.setProperty('--span', a.offsetWidth + 'px');
      } else a.removeAttribute('aria-current');
    });
  }
  function showBar() {
    bar.classList.remove('away');
  }
  function pin() {
    showBar();
    pinned = true;
    clearTimeout(unlock);
    unlock = setTimeout(() => {
      pinned = false;
      lastScroll = scrollY;
    }, 1100);
  }
  function update() {
    active();
    const y = Math.max(scrollY, 0),
      delta = y - lastScroll;
    if (
      y < 105 ||
      pinned ||
      links.classList.contains('open') ||
      bar.contains(document.activeElement) ||
      reduce.matches
    ) {
      showBar();
      lastScroll = y;
      return;
    }
    if (Math.abs(delta) < 7) return;
    bar.classList.toggle('away', delta > 0);
    lastScroll = y;
  }
  addEventListener('scroll', queueScroll, { passive: true });
  let navWidth = innerWidth;
  addEventListener('resize', () => {
    if (innerWidth === navWidth) {
      queueScroll();
      return;
    }
    navWidth = innerWidth;
    showBar();
    measureSections();
  });
  addEventListener('hashchange', pin);
  bar.addEventListener('focusin', showBar);
  document.addEventListener('click', (e) => {
    if (e.target.closest('a[href^="#"]')) pin();
  });
  if (mobileNav.addEventListener)
    mobileNav.addEventListener('change', () => {
      toggleMenu(false);
      active();
    });
  else
    mobileNav.addListener(() => {
      toggleMenu(false);
      active();
    });
  reduce.addEventListener('change', showBar);
  document.fonts.ready.then(measureSections);
  active();
  pin();

  document.querySelectorAll('a[href="#about"]').forEach((link) =>
    link.addEventListener('click', () => {
      if (reduce.matches) return;
      const replayHero = () => {
        if (scrollY > 100) return;
        hero.classList.add('restartHero');
        void hero.offsetWidth;
        hero.classList.remove('restartHero');
      };
      if (scrollY <= 100) replayHero();
      else {
        let timeout;
        const check = () => {
          if (scrollY <= 100) {
            cleanup();
            replayHero();
          }
        };
        function cleanup() {
          clearTimeout(timeout);
          removeEventListener('scroll', check);
        }
        addEventListener('scroll', check, { passive: true });
        timeout = setTimeout(cleanup, 2400);
      }
    }),
  );
})();
