// Dialogs, screenshot gallery, tours and case study controls.
(() => {
  const findId = (id) => document.getElementById(id);
  document
    .querySelectorAll('[data-case]')
    .forEach((btn) => (btn.onclick = () => findId(btn.dataset.case).showModal()));
  document.querySelectorAll('dialog').forEach(
    (d) =>
      (d.onclick = (e) => {
        if (e.target === d) {
          let r = d.getBoundingClientRect();
          if (
            e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom
          )
            d.close();
        }
      }),
  );
})();

(() => {
  const box = document.querySelector('#gallery'),
    view = box.querySelector('.viewport'),
    full = view.querySelector('img'),
    zoom = box.querySelector('#zoomShot');
  let current;
  function magnify(on) {
    view.classList.toggle('zoom', on);
    zoom.setAttribute('aria-pressed', String(on));
    zoom.textContent = on ? '−' : '+';
    zoom.setAttribute('aria-label', on ? 'Zoom out' : 'Zoom in');
  }
  function display() {
    const picture = current.images[current.n];
    box.classList.toggle('portraitView', picture.closest('.phones') !== null);
    full.src = picture.dataset.full || picture.src;
    full.alt = picture.alt;
    box.querySelector('strong').textContent =
      picture.alt + ' · ' + (current.n + 1) + ' / ' + current.images.length;
    magnify(false);
    view.scrollTo(0, 0);
  }
  const observer = new IntersectionObserver(
    (events) =>
      events.forEach((ev) => {
        if (ev.isIntersecting) {
          ev.target.classList.add('rise');
          observer.unobserve(ev.target);
        }
      }),
    { threshold: 0.13 },
  );
  document.querySelectorAll('.exhibit').forEach((card) => {
    observer.observe(card);
    const screen = card.querySelector('.screen'),
      poster = card.querySelector('.poster');
    const choices = card.querySelectorAll('.devices button'),
      phones = card.querySelector('.phones'),
      mobile = [...phones.querySelectorAll('img')],
      desktop = [...screen.querySelectorAll('img')];
    const strip = document.createElement('div');
    strip.className = 'strip';
    card.querySelector('.browse').after(strip);
    desktop.forEach((pic, index) => {
      const btn = document.createElement('button');
      btn.setAttribute('aria-label', 'Preview ' + pic.alt);
      btn.title = pic.dataset.caption;
      const img = new Image();
      img.loading = 'lazy';
      img.decoding = 'async';
      img.src = pic.dataset.thumb;
      img.alt = '';
      btn.append(img);
      strip.append(btn);
      btn.onclick = () => state.step(index - state.n);
    });

    const state = { images: desktop, n: 0 };
    const roleTour = card.classList.contains('role');
    const steps = roleTour
      ? [
          'A candidate finds an opening and submits a PDF résumé.',
          'The candidate can check the status of each application in one place.',
          'Recruiters review the résumé attached to that application, even after a profile update.',
          'Recruiters move candidates through the hiring stages.',
        ]
      : [
          'A retailer checks current stock and spots products that need restocking.',
          'Checkout calculates GST and creates an invoice for the sale.',
          'The sale reduces the stock count. Voiding it restores the quantity.',
          'Sales reports show revenue and gross profit without counting voided sales.',
        ];
    const notes = roleTour
      ? ['Browse openings on a phone.', 'Check application progress on the go.']
      : ['Check inventory from a phone.', 'Review the invoice and GST breakdown.'];
    const tour = document.createElement('button'),
      bar = document.createElement('div'),
      tip = document.createElement('p');
    bar.className = 'tourBar';
    tip.className = 'tourTip';
    tour.className = 'tourPlay';
    const devices = card.querySelector('.devices');
    devices.before(bar);
    bar.append(devices, tour);
    card.querySelector('.browse').after(tip);
    let timer = 0;
    function pause() {
      clearTimeout(timer);
      timer = 0;
      tour.textContent = '▶  Play tour';
      tour.setAttribute('aria-pressed', 'false');
    }
    pause();
    function advance() {
      timer = setTimeout(() => {
        if (state.n === state.images.length - 1) {
          pause();
          return;
        }
        state.step(1);
        advance();
      }, 4700);
    }
    tour.onclick = () => {
      if (timer) {
        pause();
        return;
      }
      if (state.n === state.images.length - 1) state.step(-state.n);
      tour.textContent = 'Ⅱ  Pause tour';
      tour.setAttribute('aria-pressed', 'true');
      advance();
    };
    card.addEventListener(
      'click',
      (e) => {
        if (e.target !== tour) pause();
      },
      true,
    );
    new IntersectionObserver(([x]) => {
      if (!x.isIntersecting) pause();
    }).observe(card);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) pause();
    });

    state.step = (dir) => {
      state.n = (state.n + dir + state.images.length) % state.images.length;
      if (state.images === mobile) {
        phones
          .querySelectorAll('button')
          .forEach((btn, i) => btn.classList.toggle('featured', state.n === i));
      } else state.images.forEach((im, i) => (im.hidden = i !== state.n));
      tip.textContent = (state.images === mobile ? notes : steps)[state.n];
      card.querySelector('.caption').textContent = state.images[state.n].dataset.caption;
      card.querySelector('.browse small').textContent = state.n + 1 + ' / ' + state.images.length;
      strip.hidden = state.images === mobile;
      Array.from(strip.children).forEach((btn, i) =>
        btn.setAttribute('aria-pressed', String(i === state.n)),
      );
      if (box.open) display();
    };
    state.images = desktop;
    state.step(0);
    choices.forEach(
      (btn, i) =>
        (btn.onclick = () => {
          choices.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
          poster.hidden = !!i;
          phones.hidden = !i;
          state.images = i ? mobile : desktop;
          state.n = 0;
          state.step(0);
        }),
    );
    phones.querySelectorAll('button').forEach(
      (btn, i) =>
        (btn.onclick = () => {
          state.n = i;
          state.step(0);
          screen.click();
        }),
    );
    card
      .querySelectorAll('[data-dir]')
      .forEach((btn) => (btn.onclick = () => state.step(Number(btn.dataset.dir))));
    screen.onclick = () => {
      current = state;
      display();
      box.showModal();
    };
    poster.onpointermove = (e) => {
      if (window.portfolioMotion.matches) return;
      let r = poster.getBoundingClientRect();
      screen.style.setProperty('--pitch', (0.5 - (e.clientY - r.top) / r.height) * 7 + 'deg');
      screen.style.setProperty('--yaw', ((e.clientX - r.left) / r.width - 0.5) * 9 + 'deg');
    };
    poster.onpointerleave = () => {
      screen.style.removeProperty('--pitch');
      screen.style.removeProperty('--yaw');
    };
    poster.addEventListener(
      'pointerdown',
      (e) => {
        if (e.pointerType === 'touch') poster.onpointermove(e);
      },
      { passive: true },
    );
    poster.addEventListener('pointercancel', poster.onpointerleave, { passive: true });
    poster.addEventListener('pointerup', poster.onpointerleave, { passive: true });
  });
  box
    .querySelectorAll('[data-dir]')
    .forEach((btn) => (btn.onclick = () => current.step(Number(btn.dataset.dir))));
  box.querySelector('#closeShot').onclick = () => box.close();
  box.onkeydown = (e) => {
    if (['ArrowRight', 'ArrowLeft'].includes(e.key) && !view.classList.contains('zoom')) {
      e.preventDefault();
      current.step(e.key === 'ArrowRight' ? 1 : -1);
    }
  };
  zoom.onclick = () => magnify(!view.classList.contains('zoom'));
  full.onclick = (e) => {
    let x = e.offsetX / full.clientWidth,
      y = e.offsetY / full.clientHeight;
    zoom.click();
    view.scrollTo(
      x * full.clientWidth - view.clientWidth / 2,
      y * full.clientHeight - view.clientHeight / 2,
    );
  };
  let touch;
  view.addEventListener(
    'touchstart',
    (e) => {
      touch = e.touches.length === 1 ? e.touches[0] : null;
    },
    { passive: true },
  );
  view.addEventListener(
    'touchend',
    (e) => {
      if (!touch || view.classList.contains('zoom')) return;
      let dx = e.changedTouches[0].clientX - touch.clientX,
        dy = e.changedTouches[0].clientY - touch.clientY;
      if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) current.step(dx < 0 ? 1 : -1);
      touch = null;
    },
    { passive: true },
  );
})();

document.querySelectorAll('.example').forEach((group) => {
  const buttons = group.querySelectorAll('button');
  buttons.forEach(
    (btn) =>
      (btn.onclick = () => {
        buttons.forEach((other) => other.setAttribute('aria-pressed', String(btn === other)));
        group.querySelector('p').textContent = btn.dataset.step;
      }),
  );
});
