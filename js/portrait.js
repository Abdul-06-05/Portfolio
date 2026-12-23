// Particle canvas and coordinated mouse and touch movement.

(() => {
  const target = document.querySelector('#introHero'),
    canvas = target.querySelector('.fire'),
    ctx = canvas.getContext('2d'),
    still = window.portfolioMotion;
  let active = false,
    id = 0,
    stamp = 0,
    delay = 0;
  const small = matchMedia('(max-width:760px), (hover:none) and (pointer:coarse)');

  const mobileCount = 15;
  let scrolling = false, scrollTimer;
  function resumeMotion() {
    scrolling = false;
    document.documentElement.classList.remove('mobile-scrolling');
    if (active) start();
  }
  window.addEventListener('scroll', () => {
    if (!small.matches || still.matches) return;
    if (!scrolling) {
      scrolling = true;
      suspend();
      document.documentElement.classList.add('mobile-scrolling');
    }
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(resumeMotion, 140);
  }, { passive: true });

  small.addEventListener?.('change', () => {
    suspend();
    start();
  });

  function suspend() {
    clearTimeout(delay);
    cancelAnimationFrame(id);
    id = 0;
  }
  document.addEventListener('introstart', () => {
    suspend();
    reset();
    if (small.matches) prepareSparks();
  });
  document.addEventListener('introend', () => {
    suspend();
    delay = setTimeout(start, 0);
  });

  const points = Array.from({ length: 60 }, (_, i) => [
    Math.random(),
    Math.random(),
    Math.random() * 0.85 + 0.2,
    Math.random() * 6,
  ]);
  // Store all 60 glow tiles on one surface. Clip each cell to keep its original edges.
  let sprites;
  function prepareSparks() {
    if (sprites) return;
    const sheet = document.createElement('canvas');
    sheet.width = 280;
    sheet.height = 168;
    const g = sheet.getContext('2d');
    if (!g) return;
    g.shadowColor = '#ff2a16';
    g.shadowBlur = 8;
    g.fillStyle = 'rgb(255,139,88)';
    points.slice(0, mobileCount).forEach(([, , radius], i) => {
      const x = (i % 10) * 28,
        y = Math.floor(i / 10) * 28;
      g.save();
      g.beginPath();
      g.rect(x, y, 28, 28);
      g.clip();
      g.beginPath();
      g.arc(x + 14, y + 14, radius * 1.6, 0, 2 * Math.PI);
      g.fill();
      g.restore();
    });
    sprites = sheet;
  }
  let cw = 0,
    ch = 0;
  const sizeCanvas = () => {
    cw = canvas.clientWidth;
    ch = canvas.clientHeight;
  };
  new ResizeObserver(sizeCanvas).observe(canvas);
  sizeCanvas();
  function draw(t) {
    id = 0;
    if (
      !active ||
      (scrolling && small.matches) ||
      still.matches ||
      document.hidden ||
      document.getElementById('opening').hasAttribute('open')
    )
      return;
    id = requestAnimationFrame(draw);
    const narrow = small.matches;
    if (t - stamp < (narrow ? 48 : 33)) return;
    stamp = t;
    if (narrow) prepareSparks();
    const w = cw,
      h = ch;
    if (!w || !h) return;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    ctx.clearRect(0, 0, w, h);
    const depth = h;
    ctx.shadowBlur = narrow ? 0 : 8;
    ctx.shadowColor = '#ff2a16';
    const count = narrow ? mobileCount : points.length;
    for (let i = 0; i < count; i++) {
      const [u, v, r, k] = points[i];
      const x = (narrow ? u : 0.33 + 0.69 * u) * w + Math.sin(k + t * 0.00063) * 14;
      const z = (v + t * 0.000041 * r) % 1;
      const y = h - depth * z,
        alpha = Math.sin(z * Math.PI) * (0.45 + 0.35 * Math.sin(k + t * 0.0016));
      if (narrow && sprites) {
        ctx.globalAlpha = alpha;
        ctx.drawImage(
          sprites,
          (i % 10) * 28,
          Math.floor(i / 10) * 28,
          28,
          28,
          x - 14,
          y - 14,
          28,
          28,
        );
      } else {
        ctx.globalAlpha = 1;
        ctx.fillStyle = 'rgba(255,139,88,' + alpha + ')';
        ctx.beginPath();
        ctx.arc(x, y, r * 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  function start() {
    if (id) cancelAnimationFrame(id);
    if (still.matches) ctx.clearRect(0, 0, canvas.width, canvas.height);
    draw(performance.now());
  }
  new IntersectionObserver(([entry]) => {
    active = entry.isIntersecting;
    target.classList.toggle('offstage', !active);
    if (active) start();
    else {
      suspend();
      reset();
    }
  }).observe(target);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) suspend();
    else start();
  });
  still.addEventListener('change', start);
  const portrait = target.querySelector('.subject'),
    ring = target.querySelector('.orbit'),
    halo = target.querySelector('.disc'),
    mist = target.querySelector('.mist');
  const wide = matchMedia('(min-width:761px)'),
    opening = document.querySelector('#opening');
  let goalX = 0,
    goalY = 0,
    goalLight = 0,
    frame = 0,
    previous = 0;
  const layers = [portrait, ring, halo, mist, canvas];
  let releaseTimer;
  // Wait for the browser to distinguish a native pan from a tap or press.
  let touch = null,
    pressTimer = 0;
  function cancelPress() {
    clearTimeout(pressTimer);
    touch = null;
  }
  function releaseTouch() {
    cancelPress();
    clearTimeout(releaseTimer);
    rest();
  }
  function touchPose() {
    if (!touch || still.matches || opening.open || !active) return;
    const { x, y, cx, cy, rx, ry } = touch;
    goalX = Math.max(-1, Math.min(1, (x - cx) / rx));
    goalY = Math.max(-1, Math.min(1, (y - cy) / ry));
    goalLight = 1;
    kick();
  }
  target.addEventListener(
    'pointerdown',
    (e) => {
      if (
        e.pointerType !== 'touch' ||
        !e.isPrimary ||
        still.matches ||
        opening.open ||
        e.target.closest('a,button')
      )
        return;
      const r = (wide.matches ? target : portrait).getBoundingClientRect();
      if (e.clientY < r.top || e.clientY > r.bottom) return;
      cancelPress();
      clearTimeout(releaseTimer);
      touch = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        cx: innerWidth / 2,
        cy: r.top + r.height / 2,
        rx: Math.min(innerWidth, target.clientWidth) / 2,
        ry: r.height / 2,
      };
      pressTimer = setTimeout(touchPose, 75);
    },
    { passive: true },
  );
  target.addEventListener(
    'pointermove',
    (e) => {
      if (!touch || touch.id !== e.pointerId) return;
      if (!goalLight && Math.abs(e.clientY - touch.y) > 5) {
        cancelPress();
        return;
      }
      touch.x = e.clientX;
      touch.y = e.clientY;
      if (goalLight) touchPose();
    },
    { passive: true },
  );
  window.addEventListener(
    'pointerup',
    (e) => {
      if (!touch || touch.id !== e.pointerId) return;
      touchPose();
      cancelPress();
      releaseTimer = setTimeout(releaseTouch, 450);
    },
    { passive: true },
  );
  window.addEventListener('pointercancel', releaseTouch, { passive: true });
  window.addEventListener('pagehide', reset);

  const axes = Array.from({ length: 5 }, () => ({ v: 0, speed: 0 }));
  function reset() {
    cancelPress();
    clearTimeout(releaseTimer);
    cancelAnimationFrame(frame);
    frame = previous = goalX = goalY = goalLight = 0;
    axes.forEach((a) => {
      a.v = a.speed = 0;
    });
    for (const el of layers)
      for (const prop of ['transform', 'translate', '--glowX', '--glowY', '--lit'])
        el.style.removeProperty(prop);
  }
  function ease(a, goal, rate, dt) {
    const distance = a.v - goal,
      velocity = a.speed + rate * distance,
      factor = Math.exp(-rate * dt);
    a.v = goal + (distance + velocity * dt) * factor;
    a.speed = (a.speed - rate * velocity * dt) * factor;
    return a.v;
  }
  function follow(t) {
    frame = 0;
    if (still.matches || document.hidden || opening.open) {
      reset();
      return;
    }
    const dt = previous ? Math.min(0.05, (t - previous) / 1000) : 1 / 60;
    previous = t;
    const x = ease(axes[0], goalX, 24, dt),
      y = ease(axes[1], goalY, 24, dt);
    const u = ease(axes[2], goalX, 13, dt),
      v = ease(axes[3], goalY, 13, dt),
      light = ease(axes[4], goalLight, 12, dt);
    const scale = wide.matches ? Math.min(1, innerWidth / 1260) : Math.min(1, innerWidth / 720);
    portrait.style.transform =
      'perspective(1400px) translate3d(' +
      x * 18 * scale +
      'px,' +
      y * 8 * scale +
      'px,0) rotateY(' +
      x * 4.5 +
      'deg) rotateX(' +
      -y * 2.4 +
      'deg)';
    if (!wide.matches) {
      ring.style.translate = 'calc(50% - ' + u * 13 * scale + 'px) ' + -v * 8 * scale + 'px';
      halo.style.translate = 'calc(50% - ' + u * 7 * scale + 'px) ' + -v * 4 * scale + 'px';
    } else {
      ring.style.translate = -u * 13 * scale + 'px calc(-50% - ' + v * 8 * scale + 'px)';
      halo.style.translate = -u * 7 * scale + 'px calc(-50% - ' + v * 4 * scale + 'px)';
    }
    halo.style.setProperty('--glowX', 50 + x * 42 + '%');
    halo.style.setProperty('--glowY', 50 + y * 42 + '%');
    halo.style.setProperty('--lit', light);
    mist.style.transform = 'translate3d(' + -u * 21 * scale + 'px,' + -v * 12 * scale + 'px,0)';
    canvas.style.transform = 'translate3d(' + x * 9 * scale + 'px,' + y * 5 * scale + 'px,0)';
    if (
      axes.some(
        (a, i) =>
          Math.abs(a.speed) > 0.002 ||
          Math.abs(a.v - [goalX, goalY, goalX, goalY, goalLight][i]) > 0.0003,
      )
    )
      frame = requestAnimationFrame(follow);
    else if (!goalLight) reset();
    else previous = 0;
  }
  function kick() {
    if (!frame) frame = requestAnimationFrame(follow);
  }
  function rest() {
    if (goalLight) {
      goalX = goalY = goalLight = 0;
      kick();
    }
  }
  target.addEventListener(
    'pointermove',
    (e) => {
      if (still.matches || opening.open || e.pointerType !== 'mouse') return;
      const r = target.getBoundingClientRect();
      goalX = Math.max(-1, Math.min(1, ((e.clientX - r.left) * 2) / r.width - 1));
      goalY = Math.max(-1, Math.min(1, ((e.clientY - r.top) * 2) / r.height - 1));
      goalLight = 1;
      kick();
    },
    { passive: true },
  );
  target.addEventListener('pointerleave', (e) => {
    if (e.pointerType !== 'touch') rest();
  });
  target.addEventListener('pointercancel', rest);
  window.addEventListener('blur', rest);
  window.addEventListener('scroll', releaseTouch, { passive: true });
  window.addEventListener('pageshow', () => {
    active =
      target.getBoundingClientRect().bottom > 0 && target.getBoundingClientRect().top < innerHeight;
    target.classList.toggle('offstage', !active);
    start();
  });
  document.addEventListener('visibilitychange', reset);
  still.addEventListener('change', reset);
  if (wide.addEventListener) wide.addEventListener('change', reset);
  else wide.addListener(reset);
  document.querySelector('#again').addEventListener('click', reset);
})();
