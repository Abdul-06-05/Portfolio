// Apply theme and motion preferences before the first paint.

window.portfolioMotion = (() => {
  const system = matchMedia('(prefers-reduced-motion: reduce)'),
    signal = document.createDocumentFragment();
  const key = 'ar-motion-v1';
  let preference;
  try {
    preference = localStorage.getItem(key);
  } catch {}
  // Explicit play links apply to this visit only.
  if (location.hash === '#play') {
    preference = 'on';
    try {
      history.replaceState(null, '', location.pathname + location.search);
    } catch {}
  }
  function apply() {
    signal.matches = preference === 'off' || (preference !== 'on' && system.matches);
    document.documentElement.toggleAttribute('data-still', signal.matches);
    const button = document.getElementById('motionSwitch');
    if (button) {
      button.textContent = signal.matches ? 'Enable animations' : 'Motion on';
      button.setAttribute(
        'aria-label',
        signal.matches ? 'Enable animations and play intro' : 'Turn off animations',
      );
      button.setAttribute('aria-pressed', String(!signal.matches));
    }
    signal.dispatchEvent(new Event('change'));
  }
  window.addEventListener('hashchange', () => {
    if (location.hash !== '#play') return;
    preference = 'on';
    apply();
    try {
      history.replaceState(null, '', location.pathname + location.search);
    } catch {}
    document.getElementById('again').click();
  });
  function changed() {
    preference = null;
    try {
      localStorage.removeItem(key);
    } catch {}
    apply();
  }
  if (system.addEventListener) system.addEventListener('change', changed);
  else system.addListener(changed);
  apply();
  document.addEventListener('DOMContentLoaded', () => {
    apply();
    document.getElementById('motionSwitch').onclick = () => {
      preference = signal.matches ? 'on' : 'off';
      try {
        localStorage.setItem(key, preference);
      } catch {}
      apply();
      if (!signal.matches) document.getElementById('again').click();
    };
  });
  return signal;
})();

try {
  document.documentElement.dataset.theme = localStorage.getItem('ar-theme') || 'dark';
} catch {
  document.documentElement.dataset.theme = 'dark';
}
