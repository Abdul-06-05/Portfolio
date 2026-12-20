// Reading progress, visibility, counters and timeline.

(() => {
  const meter = document.getElementById('reading'),
    up = document.getElementById('up');
  let progressFrame = 0,
    range = 1;
  const progressCircle = up.querySelector('circle');
  const nativeScroll =
    CSS.supports('animation-timeline', 'scroll(root block)') && CSS.supports('scale', '0 1');
  function refreshRange() {
    range = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    position();
  }
  function position() {
    if (progressFrame) return;
    progressFrame = requestAnimationFrame(() => {
      progressFrame = 0;
      const amount = Math.max(0, Math.min(1, scrollY / range));
      if (!nativeScroll || window.portfolioMotion.matches) meter.style.scale = amount + ' 1';
      const hide = scrollY < innerHeight * 0.7;
      if (up.hidden !== hide) up.hidden = hide;
      if (!hide) progressCircle.style.strokeDashoffset = 100 * (1 - amount);
    });
  }
  addEventListener('scroll', position, { passive: true });
  addEventListener('resize', refreshRange);
  refreshRange();
  new ResizeObserver(refreshRange).observe(document.body);
  window.portfolioMotion.addEventListener('change', () => {
    meter.style.removeProperty('scale');
    position();
  });
  // In the stacked layout, wait for each animated group to enter the viewport.
  const stacked = matchMedia('(max-width:880px)');
  const groups = document.querySelectorAll('.bank .techs,.exhibit .story,#compose,#bio .facts');
  const groupVisibility = new IntersectionObserver(
    (entries) => {
      for (const entry of entries)
        entry.target.classList.toggle('motion-wait', !entry.isIntersecting);
    },
    { rootMargin: '32px 0px' },
  );
  function observeGroups() {
    groupVisibility.disconnect();
    groups.forEach((group) => {
      group.classList.toggle('motion-wait', stacked.matches);
      if (stacked.matches) groupVisibility.observe(group);
    });
  }
  observeGroups();
  if (stacked.addEventListener) stacked.addEventListener('change', observeGroups);
  else stacked.addListener(observeGroups);
  const activityObserver = new IntersectionObserver((events) =>
    events.forEach(({ target, isIntersecting }) =>
      target.classList.toggle('offscreen', !isIntersecting),
    ),
  );
  document
    .querySelectorAll('#skills,#bio,#contact')
    .forEach((node) => activityObserver.observe(node));
  const stats = document.querySelector('.proof');
  const watch = new IntersectionObserver(
    (entries) => {
      if (!entries[0].isIntersecting) return;
      watch.disconnect();
      if (window.portfolioMotion.matches) return;
      stats.querySelectorAll('b').forEach((b, index) => {
        const label = b.textContent,
          n = parseInt(label),
          start = performance.now() + index * 85;
        b.parentElement.setAttribute(
          'aria-label',
          b.parentElement.textContent.replace(label, label + ' '),
        );
        function tick(t) {
          const f = Math.min(1, Math.max(0, (t - start) / 820));
          b.textContent =
            f === 1
              ? label
              : String(Math.floor(n * (1 - (1 - f) ** 3))) + (label.includes('+') ? '+' : '');
          if (f < 1) requestAnimationFrame(tick);
          else b.parentElement.classList.add('counted');
        }
        requestAnimationFrame(tick);
      });
    },
    { threshold: 0.35 },
  );
  watch.observe(stats);
})();
(() => {
  const reduce = window.portfolioMotion;
  const line = document.querySelector('.journey'),
    entries = [...line.children];
  let nearTrail = false,
    trailFrame = 0,
    trailBounds = null;
  function invalidateTrail() {
    trailBounds = null;
    trail();
  }
  const trailResize = new ResizeObserver(invalidateTrail);
  trailResize.observe(document.body);
  trailResize.observe(line);
  function trail() {
    if (!nearTrail || trailFrame) return;
    trailFrame = requestAnimationFrame(() => {
      trailFrame = 0;
      if (!trailBounds) {
        const r = line.getBoundingClientRect();
        trailBounds = {
          top: r.top + scrollY,
          h: r.height,
          rows: entries.map((e) => e.getBoundingClientRect().top + scrollY),
        };
      }
      const limit = scrollY + innerHeight * 0.86;
      const end = Math.min(1, Math.max(0, (limit - trailBounds.top) / trailBounds.h));
      const passed = entries.filter(
        (e, i) =>
          !e.classList.contains('passed') && (reduce.matches || trailBounds.rows[i] < limit),
      );
      line.style.setProperty('--filled', reduce.matches ? 1 : end);
      passed.forEach((e) => e.classList.add('passed'));
    });
  }
  new IntersectionObserver(
    ([v]) => {
      nearTrail = v.isIntersecting;
      invalidateTrail();
    },
    { rootMargin: '100px' },
  ).observe(line);
  addEventListener('scroll', trail, { passive: true });
  addEventListener('resize', invalidateTrail);
  reduce.addEventListener('change', trail);
})();

(() => {
  const target = document.querySelector('#bio .bioRoad');
  new IntersectionObserver(
    ([item], observer) => {
      if (item.isIntersecting) {
        target.classList.add('draw');
        observer.disconnect();
      }
    },
    { threshold: 0.18 },
  ).observe(target);
})();
